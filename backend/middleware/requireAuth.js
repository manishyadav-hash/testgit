import jwt from 'jsonwebtoken';
const requireAuth = async (req, res, next) => {
    const { authorization } = req.headers;
    if (!authorization) {
        return res.status(401).json({message:'Unauthorized'});
    }
    console.log("Authorization Header:", authorization);
    const token = authorization.split(' ')[1];
    try {
        const decoded =  jwt.verify(token, process.env.JWT_SECRET);
        console.log("Decoded Token:", decoded);
        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        // return res.status(500).json({message:error.message});
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}
export default requireAuth;
