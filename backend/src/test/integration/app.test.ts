import request from "supertest";
import server, { connectDB } from "../../server";
import { AuthController } from "../../controllers/AuthController";

describe('Autentication - Create account', () => {
    it('should display validtarion errors when form is empty', async () => {
        const response = await request(server)
            .post('/api/auth/create-account')
            .send({});
            const createAccountMock = jest.spyOn(AuthController, 'createAccount');

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('errors');
            expect(response.body.errors).toHaveLength(3);
            expect(createAccountMock).not.toHaveBeenCalled();
    });

    it('should return 400 when email is invalid', async () => {
        const response = await request(server)
            .post('/api/auth/create-account')
            .send({
                "name": "Test User",
                "password": "validPassword123",
                "email": "invalid-email"
            });

            const createAccountMock = jest.spyOn(AuthController, 'createAccount');

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('errors');
            expect(response.body.errors).toHaveLength(1);
            expect(createAccountMock).not.toHaveBeenCalled();
    });

    it('should return 400 when password is less than 8 characters', async () => {
        const response = await request(server)
            .post('/api/auth/create-account')
            .send({
                "name": "Test User",
                "password": "short",
                "email": "testuser@example.com"
            });

            const createAccountMock = jest.spyOn(AuthController, 'createAccount');

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('errors');
            expect(response.body.errors).toHaveLength(1);
            expect(createAccountMock).not.toHaveBeenCalled();
            expect(response.body.errors[0].msg).toBe('El password debe tener al menos 8 caracteres');
    });

    it('should create account successfully with valid data', async () => {
        
        const response = await request(server)
            .post('/api/auth/create-account')
            .send({
                "name": "Test User",
                "password": "validPassword123",
                "email": "testuser@example.com"
            });


            expect(response.status).toBe(201);
            expect(response.body).toBe('Cuenta creada correctamente');
            expect(response.body).not.toHaveProperty('errors');
    });

    it('should return 409 conflict when email already exists', async () => {
        
        // Arriba se crea el usuario por lo que esta prueba intenta crear el mismo usuario nuevamente para forzar el error 409
        const response = await request(server)
            .post('/api/auth/create-account')
            .send({
                "name": "Test User",
                "password": "validPassword123",
                "email": "testuser@example.com"
            });


            expect(response.status).toBe(409);
            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toBe('El correo ya esta registrado');
            expect(response.body).not.toHaveProperty('errors');
    });
            
});