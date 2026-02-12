const errorHandler = async (err, c) => {
    console.error(err);
    return c.json({
        success: false,
        message: err.message || 'Internal Server Error'
    }, err.status || 500);
};

export default errorHandler;