import { expect } from "chai";
import User from "../src/models/User.ts";
import request from "supertest";
import { app } from "../src/app.ts";
import { sequelize } from "../src/db.ts";
import bcrypt from "bcryptjs";
import sgMail from "@sendgrid/mail";
import sinon from "sinon";

describe("auth", () => {
    let sandbox: sinon.SinonSandbox;

    beforeEach(async () => {
        sandbox = sinon.createSandbox();
        await User.destroy({ where: {} });
    });

    afterEach(() => {
        sandbox.restore();
    });

    after(async () => {
        await sequelize.close();
    });

    // ================= REGISTER =================
    it("should register user successfully", async () => {
        const res = await request(app).post("/register").send({
            email: "test@test.com",
            password: "1234",
            confirmPassword: "1234",
            full_name: "test",
        });

        const user = await User.findOne({
            where: { email: "test@test.com" },
        });

        expect(res.status).to.eq(201);
        expect(res.body).to.deep.eq({
            success: true,
            message: "User have been created successfully!",
        });
        expect(user).to.not.be.null;
        expect(user?.full_name).to.eq("test");
        expect(user?.password).to.be.a("string");
        expect(user?.password).to.not.equal("1234");
    });

    it("should return user already exists", async () => {
        await User.create({
            email: "test@test.com",
            password: "1234",
            full_name: "test",
        });

        const res = await request(app).post("/register").send({
            email: "test@test.com",
            password: "1234",
            confirmPassword: "1234",
            full_name: "test",
        });

        expect(res.status).to.eq(400);
        expect(res.body).to.deep.eq({
            success: false,
            message: "Email Already Exists!",
        });
    });

    // ================= LOGIN =================
    it("should login successfully with valid credentials", async () => {
        const plainPassword = "Password123!";
        const hashedPassword = await bcrypt.hash(plainPassword, 12);

        await User.create({
            email: "login@test.com",
            password: hashedPassword,
            full_name: "Login User",
        });

        const res = await request(app).post("/login").send({
            email: "login@test.com",
            password: plainPassword,
        });

        expect(res.status).to.eq(200);
        expect(res.body).to.deep.eq({
            success: true,
            message: "Logged in successfully!",
        });
    });

    it("should fail login when email does not exist", async () => {
        const res = await request(app).post("/login").send({
            email: "nonexistent@test.com",
            password: "Password123!",
        });

        expect(res.status).to.eq(400);
        expect(res.body).to.deep.eq({
            success: false,
            message: "Email not exists!",
        });
    });

    it("should fail login when password is invalid", async () => {
        const hashedPassword = await bcrypt.hash("CorrectPass123!", 10);

        await User.create({
            email: "wrongpass@test.com",
            password: hashedPassword,
            full_name: "Wrong Pass User",
        });

        const res = await request(app).post("/login").send({
            email: "wrongpass@test.com",
            password: "WrongPassword!",
        });

        expect(res.status).to.eq(400);
        expect(res.body).to.deep.eq({
            success: false,
            message: "Invalid Credintials!",
        });
    });

    // ================= FORGOT PASSWORD =================
    it("should return generic success message when email does not exist", async () => {
        const sendStub = sandbox.stub(sgMail, "send").resolves();

        const res = await request(app).post("/forgot-password").send({
            email: "ghost@test.com",
        });

        expect(res.status).to.eq(200);
        expect(res.body).to.deep.eq({
            success: true,
            message:
                "If this email exists, otp code will be sent, check your email",
        });
        expect(sendStub.called).to.be.false;
    });

    it("should generate OTP, save expiration, and send email for existing user", async () => {
        const sendStub = sandbox.stub(sgMail, "send").resolves();

        await User.create({
            email: "otp@test.com",
            password: "hashedPassword",
            full_name: "OTP User",
        });

        const res = await request(app).post("/forgot-password").send({
            email: "otp@test.com",
        });

        const updatedUser = await User.findOne({
            where: { email: "otp@test.com" },
        });

        expect(res.status).to.eq(200);
        expect(res.body.success).to.be.true;
        expect(sendStub.calledOnce).to.be.true;
        expect(updatedUser?.passwordVerfication)
            .to.be.a("string")
            .with.lengthOf(6);
        expect(
            updatedUser?.passwordVerficationExpirationDate,
        ).to.be.an.instanceOf(Date);
        expect(
            updatedUser?.passwordVerficationExpirationDate!.getTime(),
        ).to.be.greaterThan(Date.now());
    });

    it("should return 400 when email provider fails to send OTP", async () => {
        sandbox.stub(sgMail, "send").rejects(new Error("SendGrid failure"));

        await User.create({
            email: "failmail@test.com",
            password: "hashedPassword",
            full_name: "Fail Mail User",
        });

        const res = await request(app).post("/forgot-password").send({
            email: "failmail@test.com",
        });

        expect(res.status).to.eq(400);
        expect(res.body).to.deep.eq({
            success: false,
            message: "Error occured, please try again later!",
        });
    });

    // ================= VERIFY PASSWORD (OTP) =================
    it("should verify valid and non-expired OTP successfully", async () => {
        await User.create({
            email: "verify@test.com",
            password: "hashedPassword",
            full_name: "Verify User",
            passwordVerfication: "123456",
            passwordVerficationExpirationDate: new Date(
                Date.now() + 15 * 60 * 1000,
            ),
        });

        const res = await request(app).post("/verify-password").send({
            email: "verify@test.com",
            confirmationPassword: "123456",
        });

        expect(res.status).to.eq(200);
        expect(res.body).to.deep.eq({
            success: true,
            message: "",
        });
    });

    it("should reject expired or wrong OTP", async () => {
        await User.create({
            email: "expired@test.com",
            password: "hashedPassword",
            full_name: "Expired User",
            passwordVerfication: "123456",
            passwordVerficationExpirationDate: new Date(Date.now() - 1000), // منتهي
        });

        const res = await request(app).post("/verify-password").send({
            email: "expired@test.com",
            confirmationPassword: "123456",
        });

        expect(res.status).to.eq(400);
        expect(res.body).to.deep.eq({
            success: false,
            message: "otp entered is wrong!",
        });
    });

    // ================= RESET PASSWORD =================
    it("should reset password, hash it, and clear OTP fields", async () => {
        const oldPlain = "OldPassword123!";
        const newPlain = "NewPassword123!";
        const oldHash = await bcrypt.hash(oldPlain, 10);

        await User.create({
            email: "reset@test.com",
            password: oldHash,
            full_name: "Reset User",
            passwordVerfication: "654321",
            passwordVerficationExpirationDate: new Date(
                Date.now() + 15 * 60 * 1000,
            ),
        });

        const res = await request(app).post("/reset-password").send({
            email: "reset@test.com",
            confirmationPassword: "654321",
            password: newPlain,
        });

        const updatedUser = await User.findOne({
            where: { email: "reset@test.com" },
        });

        expect(res.status).to.eq(200);
        expect(res.body).to.deep.eq({
            success: true,
            message: "passsword reset successfully!",
        });
        expect(updatedUser?.passwordVerfication).to.be.null;
        expect(updatedUser?.passwordVerficationExpirationDate).to.be.null;
        expect(updatedUser?.password).to.not.equal(oldHash);
        expect(await bcrypt.compare(newPlain, updatedUser!.password)).to.be
            .true;
    });

    it("should reject setting the same old password", async () => {
        const samePlain = "SamePassword123!";
        const sameHash = await bcrypt.hash(samePlain, 10);

        await User.create({
            email: "samepass@test.com",
            password: sameHash,
            full_name: "Same Pass User",
            passwordVerfication: "111222",
            passwordVerficationExpirationDate: new Date(
                Date.now() + 15 * 60 * 1000,
            ),
        });

        const res = await request(app).post("/reset-password").send({
            email: "samepass@test.com",
            confirmationPassword: "111222",
            password: samePlain,
        });

        expect(res.status).to.eq(400);
        expect(res.body).to.deep.eq({
            success: false,
            message: "your can't set your old password, choose another one!",
        });
    });

    // ================= LOGOUT =================
    it("should logout successfully and clear cookie", async () => {
        const agent = request.agent(app);
        const plainPassword = "Password123!";
        const hashedPassword = await bcrypt.hash(plainPassword, 10);

        await User.create({
            email: "logout@test.com",
            password: hashedPassword,
            full_name: "Logout User",
        });

        await agent.post("/login").send({
            email: "logout@test.com",
            password: plainPassword,
        });

        const res = await agent.post("/logout");

        expect(res.status).to.eq(200);
        expect(res.body).to.deep.eq({
            success: true,
            message: "logged out successfully!",
        });
    });

    it("should check user is authenticted with sessionId and return user data", async () => {
        const hashedPassword = await bcrypt.hash("1234", 10);

        const user = await User.create({
            email: "test@test.com",
            password: hashedPassword,
            full_name: "test",
        });

        const agent = request.agent(app);

        await agent
            .post("/login")
            .send({
                email: "test@test.com",
                password: "1234",
            })
            .expect(200);

        await agent.get("/me").expect(200);
    });
});
