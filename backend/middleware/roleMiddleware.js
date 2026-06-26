/**
 * roleMiddleware - restrict access based on user roles
 * @param {...string} roles - allowed roles (e.g. 'admin', 'superadmin')
 */
const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Akses ditolak. Hanya ${roles.join(' atau ')} yang diperbolehkan mengakses endpoint ini.`,
      });
    }

    next();
  };
};

export default roleMiddleware;
