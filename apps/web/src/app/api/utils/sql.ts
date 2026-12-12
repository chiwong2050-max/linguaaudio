import { neon } from '@neondatabase/serverless';
import { getPgPool, isNeonDatabaseUrl } from '@/lib/database';

type Row = Record<string, any>;

export type TransactionOptions = {
  isolationLevel?: 'ReadUncommitted' | 'ReadCommitted' | 'RepeatableRead' | 'Serializable';
  readOnly?: boolean;
  deferrable?: boolean;
};

type QueryText = { text: string; params: unknown[] };

/** Runs queries on whichever database DATABASE_URL points at. */
type Executor = {
  query: (text: string, params: unknown[]) => Promise<Row[]>;
  transaction: (queries: QueryText[], options: TransactionOptions) => Promise<Row[][]>;
};

const MISSING_DATABASE_URL =
  'DATABASE_URL is not set. See "Database" in MIGRATION.md for how to set up a database.';

/**
 * One piece of a query: either literal SQL text or a value to bind. A nested
 * sql`...` fragment is just a value here; it is flattened while the query is
 * serialised, so a fragment is never bound as a single parameter.
 */
type Segment = { kind: 'text'; value: string } | { kind: 'param'; value: unknown };

/** Splits a tagged template into text/param segments. */
function templateSegments(strings: TemplateStringsArray, values: unknown[]): Segment[] {
  const segments: Segment[] = [];
  for (let index = 0; index < values.length; index += 1) {
    const text = strings[index];
    if (text) segments.push({ kind: 'text', value: text });
    segments.push({ kind: 'param', value: values[index] });
  }
  const tail = strings[values.length];
  if (tail) segments.push({ kind: 'text', value: tail });
  return segments;
}

/**
 * Splits pre-numbered text ($1, $2, ...) and its parameter array into segments,
 * for the sql(text, params) form. The placeholder order defines the params.
 */
function textSegments(text: string, params: unknown[]): Segment[] {
  const segments: Segment[] = [];
  const placeholder = /\$(\d+)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = placeholder.exec(text)) !== null) {
    if (match.index > last) {
      segments.push({ kind: 'text', value: text.slice(last, match.index) });
    }
    segments.push({ kind: 'param', value: params[Number(match[1]) - 1] });
    last = match.index + match[0].length;
  }
  if (last < text.length) segments.push({ kind: 'text', value: text.slice(last) });
  return segments;
}

function toSegments(textOrStrings: string | TemplateStringsArray, values: unknown[]): Segment[] {
  if (typeof textOrStrings === 'string') {
    const params = values[0];
    return textSegments(textOrStrings, Array.isArray(params) ? params : []);
  }
  return templateSegments(textOrStrings, values);
}

/**
 * Serialises segments to SQL text with $1, $2, ... placeholders, flattening any
 * nested sql`...` fragment into the same numbering as the outer query.
 */
function serialise(segments: Segment[], params: unknown[]): string {
  let text = '';
  for (const segment of segments) {
    if (segment.kind === 'text') {
      text += segment.value;
      continue;
    }
    if (segment.value instanceof PendingQuery) {
      text += serialise(segment.value.segments, params);
    } else {
      params.push(segment.value);
      text += '$' + params.length;
    }
  }
  return text;
}

/**
 * A query that runs when awaited, like the Neon driver's queries, so it can
 * also be collected into sql.transaction([...]) without running first.
 */
class PendingQuery implements PromiseLike<Row[]> {
  private result: Promise<Row[]> | null = null;
  readonly segments: Segment[];
  readonly text: string;
  readonly params: unknown[];

  constructor(
    segments: Segment[],
    private readonly execute: (text: string, params: unknown[]) => Promise<Row[]>
  ) {
    this.segments = segments;
    const params: unknown[] = [];
    this.text = serialise(segments, params);
    this.params = params;
  }

  private run() {
    this.result ??= this.execute(this.text, this.params);
    return this.result;
  }

  then<TResult1 = Row[], TResult2 = never>(
    onFulfilled?: ((rows: Row[]) => TResult1 | PromiseLike<TResult1>) | null,
    onRejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ) {
    return this.run().then(onFulfilled, onRejected);
  }

  catch<TResult = never>(onRejected?: ((reason: unknown) => TResult | PromiseLike<TResult>) | null) {
    return this.run().catch(onRejected);
  }

  finally(onFinally?: (() => void) | null) {
    return this.run().finally(onFinally);
  }
}

function beginStatement({ isolationLevel, readOnly, deferrable }: TransactionOptions) {
  const isolation = {
    ReadUncommitted: ' ISOLATION LEVEL READ UNCOMMITTED',
    ReadCommitted: ' ISOLATION LEVEL READ COMMITTED',
    RepeatableRead: ' ISOLATION LEVEL REPEATABLE READ',
    Serializable: ' ISOLATION LEVEL SERIALIZABLE',
  };
  return (
    'BEGIN' +
    (isolationLevel ? isolation[isolationLevel] : '') +
    (readOnly === undefined ? '' : readOnly ? ' READ ONLY' : ' READ WRITE') +
    (deferrable ? ' DEFERRABLE' : '')
  );
}

function createNeonExecutor(connectionString: string): Executor {
  const neonSql = neon(connectionString);
  return {
    query: (text, params) => neonSql(text, params),
    transaction: (queries, options) =>
      neonSql.transaction(
        queries.map(({ text, params }) => neonSql(text, params)),
        options
      ),
  };
}

function requirePgPool() {
  const pool = getPgPool();
  if (!pool) {
    throw new Error('Expected a node-postgres pool for a non-Neon DATABASE_URL');
  }
  return pool;
}

function createPgExecutor(): Executor {
  return {
    query: async (text, params) => (await requirePgPool().query(text, params)).rows,
    transaction: async (queries, options) => {
      const client = await requirePgPool().connect();
      try {
        await client.query(beginStatement(options));
        const results: Row[][] = [];
        for (const { text, params } of queries) {
          results.push((await client.query(text, params)).rows);
        }
        await client.query('COMMIT');
        return results;
      } catch (error) {
        await client.query('ROLLBACK').catch((rollbackError: unknown) => {
          console.error('Rolling back the transaction failed:', rollbackError);
        });
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

const missingDatabaseExecutor: Executor = {
  query: () => Promise.reject(new Error(MISSING_DATABASE_URL)),
  transaction: () => Promise.reject(new Error(MISSING_DATABASE_URL)),
};

function createExecutor(connectionString: string | undefined): Executor {
  if (!connectionString) {
    return missingDatabaseExecutor;
  }
  return isNeonDatabaseUrl(connectionString)
    ? createNeonExecutor(connectionString)
    : createPgExecutor();
}

function createQueryBuilder(execute: (text: string, params: unknown[]) => Promise<Row[]>) {
  return (textOrStrings: string | TemplateStringsArray, ...values: unknown[]) =>
    new PendingQuery(toSegments(textOrStrings, values), execute);
}

const runOnlyInTransaction = () =>
  Promise.reject(
    new Error('Queries built inside sql.transaction() must be returned in the array, not awaited.')
  );

/**
 * The same helper as Anything's Neon one: tagged template, sql(text, params),
 * sql.query and sql.transaction, each resolving to rows. The transaction
 * callback may return the queries or a Promise of them.
 */
function createSql(executor: Executor) {
  return Object.assign(createQueryBuilder(executor.query), {
    query: createQueryBuilder(executor.query),
    async transaction(
      queriesOrFn:
        | PendingQuery[]
        | ((txn: ReturnType<typeof createQueryBuilder>) => PendingQuery[] | Promise<PendingQuery[]>),
      options: TransactionOptions = {}
    ) {
      const queries = await (typeof queriesOrFn === 'function'
        ? queriesOrFn(createQueryBuilder(runOnlyInTransaction))
        : queriesOrFn);
      for (const query of queries) {
        if (!(query instanceof PendingQuery)) {
          throw new TypeError('sql.transaction() expects queries created with sql');
        }
      }
      return executor.transaction(
        queries.map(({ text, params }) => ({ text, params })),
        options
      );
    },
  });
}

const sql = createSql(createExecutor(process.env.DATABASE_URL));

export type Sql = typeof sql;

export default sql;
