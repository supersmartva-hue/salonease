// Validate req.body / req.query with a Zod schema; replaces it with parsed data.
export const validate = (schema, source = 'body') => (req, _res, next) => {
  try {
    req[source] = schema.parse(req[source] ?? {});
    next();
  } catch (err) { next(err); }
};
