// Keeps only the parsed data, which drops unknown fields.
// req.query is read-only in Express 5, so a parsed query goes in res.locals.
export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const error = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    return res.status(400).json({ success: false, error });
  }
  if (source === 'body') req.body = result.data;
  else res.locals.query = result.data;
  next();
};
