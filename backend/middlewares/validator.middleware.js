const validator = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      console.log(result.error);

      return res.status(400).json({
        success: false,
        fieldErrors: result.error.flatten().fieldErrors,
        formErrors: result.error.flatten().formErrors,
        issues: result.error.issues,
      });
    }

    // Store validated data
    req.body = result.data;
    next();
  };
};
export default validator;
