import type { Response, Request } from "express";
import User from "../models/User.ts";
import bcrypt from "bcryptjs";
import sgMail from "@sendgrid/mail";
import { Op } from "sequelize";
import AppError from "../error/AppError.ts";
import crypto from 'node:crypto'

export const register = async (req: Request, res: Response) => {
    const { email, password, full_name } = req.body;

    const user = await User.findOne({
        where: {
            email,
        },
    });

    if (user) throw new AppError("Email Already Exists!", 400);

    const hashedPassword = await bcrypt.hash(password, 12);

    const data = await User.create({
        email,
        password: hashedPassword,
        full_name,
    });

    req.session.userId = data.id;

    return res.status(201).json({
        success: true,
        message: "User have been created successfully!",
    });
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({
        where: {
            email,
        },
    });

    if (!user) throw new AppError("Email not exists!", 400);

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) throw new AppError("Invalid Credintials!", 400);

    req.session.userId = user.id;

    return res.json({
        success: true,
        message: "Logged in successfully!",
    });
};

export const forgotPassword = async (req: Request, res: Response) => {
    // in this method if otp is already sent, and the user sent another one the last one becomes invalid
    // and the app will check only the latest one sent, at this scale it's ok, a 30 seconds resend otp threshold
    // in the client is also ok, specially that there is a rate limiter for otp requests implemented.
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });

    const emailSendMessage =
        "If this email exists, otp code will be sent, check your email";

    if (!user)
        // send fake succsess message, to prevent hacker from guessing emails in the database
        return res.json({
            success: true,
            message: emailSendMessage,
        });

    // think of refactoring this to static method or helper function if needed
    const otpDigitsLength = 6;
    const max = Math.pow(10, otpDigitsLength);
    const otp = crypto.randomInt(0, max).toString().padStart(otpDigitsLength, '0');    

    const msg = {
        to: email,
        from: "ahmedbody866@gmail.com",
        subject: "Sending with SendGrid is Fun",
        html: `
            Your confirmation password is: <strong>${otp}</strong>
        `,
    };

    try {
        await sgMail.send(msg);
    } catch (error) {
        throw new AppError("Error occured, please try again later!", 400);
    }

    await user.update({
        passwordVerfication: otp,
        passwordVerficationExpirationDate: new Date(
            Date.now() + 60 * 60 * 1000, // 1 hour
        ),
    });

    return res.json({
        success: true,
        message: emailSendMessage,
    });
};

export const verifyPassword = async (req: Request, res: Response) => {
    const { email, confirmationPassword } = req.body;

    const user = await User.findOne({
        where: {
            email,
            passwordVerfication: confirmationPassword,
            passwordVerficationExpirationDate: {
                [Op.gt]: new Date(),
            },
        },
    });

    if (!user) throw new AppError("otp entered is wrong!", 400);

    return res.json({
        success: true,
        message: "",
    });
};

export const resetPassword = async (req: Request, res: Response) => {
    const { email, confirmationPassword, password } = req.body;

    const user = await User.findOne({
        where: {
            email,
            passwordVerfication: confirmationPassword,
            passwordVerficationExpirationDate: {
                [Op.gt]: new Date(),
            },
        },
    });

    if (!user) throw new AppError("otp entered is wrong!", 400);

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch)
        throw new AppError(
            "your can't set your old password, choose another one!",
            400,
        );

    const hashedPassword = await bcrypt.hash(password, 12);

    await user.update({
        passwordVerfication: null,
        passwordVerficationExpirationDate: null,
        password: hashedPassword,
    });

    return res.json({
        success: true,
        message: "passsword reset successfully!",
    });
};

export const logout = async (req: Request, res: Response) => {
    req.session.destroy((err) => {
        if (err) throw new AppError("Error! try again later", 500);
    });

    res.clearCookie("connect.sid");

    return res.json({
        success: true,
        message: "logged out successfully!",
    });
};

export const authCheck = async (req: Request, res: Response) => {
    const userId = req.session.userId;

    const user = await User.findByPk(userId, {
        attributes: ["id", "full_name", "email"],
    });

    if (!user) throw new AppError("User not found!", 404);

    return res.json({
        success: true,
        user,
    });
}