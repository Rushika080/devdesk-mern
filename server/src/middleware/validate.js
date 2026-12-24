// Replaces req.body with the parsed data, which drops unknown fields
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const error = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    return res.status(400).json({ success: false, error });
  }
  req.body = result.data;
  next();
};
