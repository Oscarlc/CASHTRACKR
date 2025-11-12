import { createRequest, createResponse } from "node-mocks-http";
import { AuthController } from "../../../controllers/AuthController";
import User from "../../../models/User";
import { checkPassword, hashPassword } from "../../../utils/auth";
import { generateToken } from "../../../utils/token";
import { AuthEmail } from "../../../emails/AuthEmail";
import { generateJWT } from "../../../utils/jwt";

// Dejarlo asi importa todos los metodos y propiedades de User
jest.mock("../../../models/User");
jest.mock("../../../utils/auth");
jest.mock("../../../utils/token");
jest.mock("../../../utils/jwt");

describe("AuthController.createAccount", () => {

    jest.clearAllMocks();

    it("should return 409 if user already exists", async () => {

        // Simula que el usuario ya existe
        (User.findOne as jest.Mock).mockResolvedValue(true)

        const req = createRequest({
            method: "POST",
            url: "/api/auth/create-account",
            body: {
                email: "test@test.com",
                password: "password123",
            },
        });
        const res = createResponse();
        await AuthController.createAccount(req, res);
        expect(res.statusCode).toBe(409);
        expect(User.findOne).toHaveBeenCalled()
        expect(User.findOne).toHaveBeenCalledTimes(1)
        expect(res._getJSONData()).toEqual({ error: "El correo ya esta registrado" });
    });

    it("should create a new user if user does not exist", async () => {

        const hashedPassword = "hashedPassword";
        const tokenGenerated = "123456";

        const req = createRequest({
            method: "POST",
            url: "/api/auth/create-account",
            body: {
                email: "test@test.com",
                password: "password123",
                name: "Test User"
            },
        });
        const res = createResponse();

        const mockUser = {
            ...req.body,
            save: jest.fn()
        };

        // Simula que el usuario no existe
        (User.findOne as jest.Mock).mockResolvedValue(null);
        // Simula la creación del usuario
        (User.create as jest.Mock).mockResolvedValue(mockUser);
        (hashPassword as jest.Mock).mockResolvedValue(hashedPassword);
        (generateToken as jest.Mock).mockReturnValue(tokenGenerated);

        jest.spyOn(AuthEmail, 'sendConfirmationEmail').mockImplementation(() => Promise.resolve());

        await AuthController.createAccount(req, res);
        expect(res.statusCode).toBe(201);
        expect(res._getJSONData()).toBe("Cuenta creada correctamente");

        expect(mockUser.save).toHaveBeenCalled()
        expect(mockUser.password).toBe(hashedPassword)
        expect(mockUser.token).toBe(tokenGenerated)

        expect(User.create).toHaveBeenCalled()
        expect(User.create).toHaveBeenCalledTimes(1)
        expect(User.create).toHaveBeenCalledWith(req.body)

        expect(hashPassword).toHaveBeenCalled()
        expect(hashPassword).toHaveBeenCalledTimes(1)
        expect(hashPassword).toHaveBeenCalledWith(req.body.password)

        expect(generateToken).toHaveBeenCalled()
        expect(generateToken).toHaveBeenCalledTimes(1)

        expect(AuthEmail.sendConfirmationEmail).toHaveBeenCalled()
        expect(AuthEmail.sendConfirmationEmail).toHaveBeenCalledTimes(1)
        expect(AuthEmail.sendConfirmationEmail).toHaveBeenCalledWith({
            name: mockUser.name,
            email: mockUser.email,
            token: mockUser.token
        })
        
    })

});

describe("AuthController.login", () => {


    jest.clearAllMocks();

    it("should return 404 if user is not found", async () => {
        const email = "test@test.com";
        const password = "password123";
        (User.findOne as jest.Mock).mockResolvedValue(null)
        const req = createRequest({
            method: "POST",
            url: "/api/auth/login",
            body: {
                email : email,
                password: password
            },
        });
        const res = createResponse();

        await AuthController.login(req, res);
        expect(res.statusCode).toBe(404);
        expect(res._getJSONData()).toEqual({ error: "Usuario no encontrado" });
    });

    it("should return 403 if user is not confirmed", async () => {
        const email = "test@test.com";
        const password = "password123";

        const mockUser = {
            id: 1,
            email : email,
            password: "hashedPassword",
            name: "Test User",
            confirmed: false
        };

        (User.findOne as jest.Mock).mockResolvedValue(mockUser)
        const req = createRequest({
            method: "POST",
            url: "/api/auth/login",
            body: {
                email : email,
                password: password
            },
        });
        const res = createResponse();
        await AuthController.login(req, res);
        expect(res.statusCode).toBe(403);
        expect(res._getJSONData()).toEqual({ error: "La cuenta no ha sido confirmada" });
        expect(User.findOne).toHaveBeenCalled()
    });

    it("should return a 401 if password is incorrect", async () => {
        const email = "test@test.com";
        const password = "password123";

        const mockUser = {
            id: 1,
            email : email,
            password: "hashedPassword",
            name: "Test User",
            confirmed: true
        };

        (User.findOne as jest.Mock).mockResolvedValue(mockUser)

        const req = createRequest({
            method: "POST",
            url: "/api/auth/login",
            body: {
                email : email,
                password: password,
            }
        });
        
        const res = createResponse();

        // Si la contraseña no coincide arroja el error
        (checkPassword as jest.Mock).mockResolvedValue(false)
        await AuthController.login(req, res);

        expect(res.statusCode).toBe(401)
        expect(res._getJSONData()).toEqual({error: 'Constraseña incorrecta'});
        expect(checkPassword).toHaveBeenCalled()
        expect(checkPassword).toHaveBeenCalledTimes(1)
        expect(checkPassword).toHaveBeenCalledWith(password, mockUser.password)
    });

    it("should return a JWT if authentication is successful", async () => {
        const email = "test@test.com";
        const password = "password123";

        const mockUser = {
            id: 1,
            email : email,
            password: "hashedPassword",
            name: "Test User",
            confirmed: true
        };



        const req = createRequest({
            method: "POST",
            url: "/api/auth/login",
            body: {
                email : email,
                password: password,
            }
        });
        
        const res = createResponse();

        const fakeToken = "fake-jwt-token";

        // Si la contraseña no coincide arroja el error
        (User.findOne as jest.Mock).mockResolvedValue(mockUser);
        (checkPassword as jest.Mock).mockResolvedValue(true);
        (generateJWT as jest.Mock).mockReturnValue(fakeToken);

        await AuthController.login(req, res);

        expect(res.statusCode).toBe(200)
        expect(res._getJSONData()).toEqual(fakeToken);
        expect(generateJWT).toHaveBeenCalled()
        expect(generateJWT).toHaveBeenCalledTimes(1)
        expect(generateJWT).toHaveBeenCalledWith(mockUser.id)
    });
});
