const User = require("../models/user"); // importing users 
const bcrypt = require("bcryptjs"); 
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
dotenv.config();

const register =  async (req, res) => {  //new function for resgister logic
  try {
    const email = req.body.email; // storing the email given through request body 
    const password = req.body.password; // storing the password given through request body

    if(!email || !password){ //checking if the password and email is empty
        return res.status(400).json({message:"Email and password required"});
    }

    const emailLowerCase = email.toLowerCase(); // converting email to lowercase
    const existingUser = await User.findOne({ email: emailLowerCase }); //checking if user already exists

    if(existingUser){ //error message for exisiting user
      return res.status(400).json({message:"User already exist"});
    };

    const hashPassword = await bcrypt.hash(password,10); // converting our given password to hash using bycrpt 

    const newUser = await User.create({ //creating user object
      email: emailLowerCase,
      password: hashPassword,
    });

    res.status(201).json({message: "User registered", user: newUser,});

  } catch (error) { 
    console.error(error);
    res.status(500).json({ message: error.message || "Something went wrong" });
  }
};

const login =  async (req, res) => {
  try {
    const email = req.body.email; // storing the email given through request body 
    const password = req.body.password; // storing the password given through request body

    if(!email || !password){ //checking if the password and email is empty
        return res.status(400).json({message:"Email and password required"});
    }

    const emailLowerCase = email.toLowerCase(); // converting email to lowercase
    const existingUser = await User.findOne({ email: emailLowerCase }); //checking if user already exists

    if(!existingUser){ //error message for exisiting user
      return res.status(400).json({message:"User already exist"});
    };

    const isPasswordValid = await bcrypt.compare(password,existingUser.password); //comparing given password to hash

    //
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password" }); //if password is not correct errror is sent
    }

    //
    const token = jwt.sign( //creating tocken 
      {email: existingUser.email,},
      process.env.JWT_SECRET, // to acess our secert from our env file
      {expiresIn: "1d"}, // determines the time when the token expires,
    );

    return res.status(200).json({ message: "Login successful", token: token });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

const authController = {
  register,
  login,
};

module.exports = authController;
