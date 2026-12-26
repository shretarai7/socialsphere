export default (err, req, res, next) => {
  let status = err.status || 500, message = err.message;
  if (err.code === 11000) { status = 409; message = `That ${Object.keys(err.keyValue)[0]} is already taken`; }
  else if (['ValidationError', 'CastError', 'MulterError'].includes(err.name)) status = 400;
  if (status === 500) { console.error(err); message = 'Something went wrong'; }
  res.status(status).json({ message });
};
