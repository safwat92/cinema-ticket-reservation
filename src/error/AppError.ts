export default class AppError extends Error {
    public statusCode: number;
    public message: string;
    
    constructor(message: string, statusCode: number) {
        // call Error classs constructor with message
        super(message);
        this.statusCode = statusCode;
        this.message = message;
    }
}