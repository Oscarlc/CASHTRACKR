import { Request, Response } from "express";
import User from "../models/User";
import { checkPassword, hashPassword } from "../utils/auth";
import { generateToken } from "../utils/token";
import { AuthEmail } from "../emails/AuthEmail";
import { generateJWT } from "../utils/jwt";

export class AuthController {
    static createAccount = async (req: Request, res: Response) => {
        const { email, password } = req.body

        // prevenir duplicados
        const userExists = await User.findOne({where: {email}})
        if (userExists) {
            const error = new Error('El correo ya esta registrado')
            res.status(409).json({error: error.message})
            return
        }

        try {
            const user = await User.create(req.body);
            user.password = await hashPassword(password)
            user.token = generateToken()

            await AuthEmail.sendConfirmationEmail({
                name: user.name,
                email: user.email,
                token: user.token
            })
            await user.save()
            res.status(201).json('Cuenta creada correctamente')
        } catch (error) {
            /* console.log(error); */
            
            res.status(500).json({error: 'Hubo un error'})
        }
    }

    static confirmAccount = async (req: Request, res: Response) => {
        const { token } = req.body
        const user = await User.findOne({ where: {token: token}})

        if (!user) {
           const error = new Error('Token no valido')
           res.status(401).json({error: error.message})
           return
        }

        //En caso que encuentre el usuario lo confirma
        user.confirmed = true;
        // elimina el token una vez que se utilizó
        user.token = null
        // Lo guarda
        user.save();
        res.json("Cuenta confirmada correctamente")
        
    }

    static login = async (req: Request, res: Response) => {
        const { email, password } = req.body

        // Revisa si el usuario existe
        const user = await User.findOne({where: {email}})
        if (!user) {
            const error = new Error('Usuario no encontrado')
            res.status(404).json({error: error.message})
            return
        }
        
        if (!user.confirmed) {
            const error = new Error('La cuenta no ha sido confirmada')
            res.status(403).json({error: error.message})
            return
        }

        const isPasswordCorrect = await checkPassword(password, user.password)
        if (!isPasswordCorrect) {
            const error = new Error('Constraseña incorrecta')
            res.status(401).json({error: error.message})
            return
        }      
        
        const token = generateJWT(user.id)

        res.json(token)

    }

    static forgotPassword = async (req: Request, res: Response) => {
        const { email } = req.body

        // Revisa si el usuario existe
        const user = await User.findOne({where: {email}})
        if (!user) {
            const error = new Error('Usuario no encontrado')
            res.status(404).json({error: error.message})
            return
        }

        user.token = generateToken()
        await user.save()

        await AuthEmail.sendPasswordResetToken({
            name: user.name,
            email: user.email,
            token: user.token
        })
        res.json('Revisa tu mail')
    }

    static validateToken = async (req: Request, res: Response) => {

        const { token } = req.body

        const tokenExists = await User.findOne({where: {token}})    

        if (!tokenExists) {
           const error = new Error('Token no valido')
           res.status(404).json({error: error.message})
           return
        }

        res.json('buen token bro');
        
    }

    static resetPasswordWithToken = async (req: Request, res: Response) => {
        const { token } = req.params
        const { password } = req.body

        const user = await User.findOne({where: {token}})    

        if (!user) {
           const error = new Error('Token no valido')
           res.status(404).json({error: error.message})
           return
        }

        user.password = await hashPassword(password)
        user.token = null
        await user.save()

        res.json('Se modifico la contraseña correctamente');
    }

    static user = async (req: Request, res: Response) => { 
        res.json(req.user)
    }

    static updateCurrentUserPassword = async (req: Request, res: Response) => { 

        const { current_password, new_password } = req.body
        const { email } = req.user

        const user = await User.findOne({where: {email}})

        const isPasswordCorrect = await checkPassword(current_password, user.password)
        if (!isPasswordCorrect) {
            const error = new Error('La constraseña actual es incorrecta')
            res.status(401).json({error: error.message})
            return
        }

        user.password = await hashPassword(new_password)
        await user.save()

        res.json('Contraseña actualizada correctamente')
    }

    static checkPassword = async (req: Request, res: Response) => { 
        
        const { password } = req.body
        const { email } = req.user

        const user = await User.findOne({where: {email}})

        const isPasswordCorrect = await checkPassword(password, user.password)
        if (!isPasswordCorrect) {
            const error = new Error('La constraseña actual es incorrecta')
            res.status(401).json({error: error.message})
            return
        }

        res.json('Contraseña correcta')
    }
}