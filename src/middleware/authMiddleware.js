
const requireAuth = (req, res, next) => {

    // Check whether user is logged in
    if (!req.session || !req.session.userId) {
        return res.status(401).json({
            message: 'Please login first!'
        });
    }

    // User is authenticated
    next();
};

module.exports = requireAuth;
