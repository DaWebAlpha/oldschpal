import validator from 'validator';
import { User } from "../models/userModel.js";
import { autoCatchFn } from '../utils/autoCatchFn.js';



export const registerUser = async (req, res) =>{
    const { firstName, lastName, email, birthDate,phoneNumber, password} = req.body || {};

    if(!firstName || !lastName || !email || !birthDate || !phoneNumber  || !password){
        return res.status(400).json({
            message: "All fields are required",
        })
    }

    if(!validator.isEmail(email)){
        return res.status(400).json({
            message: "Enter a valid email",
        })
    }

    try{
        const userEmail = await User.findOne({email});
        const userPhone = await User.findOne({phoneNumber});
        if(userEmail){
            return res.status(400).json({
                message: "User with this email already exists",
            })
        }

        if(userPhone){
            return res.status(400).json({
                message: "User with this phone number already exists",
            })
        }

        await User.create({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          birthDate,
          phoneNumber: phoneNumber.trim(),
          password,
        });


        return res.status(201).json({
            success: true,
            message: "User registered successfully",
        })

        /* return res.redirect("/login"); */
    }catch (err) {
    console.error("Error during user registration:", err);

    let message = "Registration failed. Please try again.";
    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map((e) => e.message);
        message = messages.join(" ");
    }

    return res.status(400).json({
        success: false,
        message,
    });
}
}