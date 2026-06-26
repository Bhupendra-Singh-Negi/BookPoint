import User from "../models/User.model.js";
import { generate } from "otp-generator";
import sendOtp from "../utils/sentOTP.js";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "user already exists" });
    }

    const otp = generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });

    // send otp
    try {
      await sendOtp(email, otp);
      console.log("OTP sent");
    } catch (error) {
      console.error(error);
      return res.status(400).json({
        success: false,
        message: "Error in sending OTP to email",
        error: error.message,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    const studentId = `ST-${uuidv4().slice(0, 8).toUpperCase()}`;

    // create new user
    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      otp,
      otpExpiry,
      studentId,
    });
    res.status(200).json({
      success: true,
      message: "User register successfully, otp is send to email",
    });
  } catch (error) {
    console.log("Registeration failed");
    res.status(400).json({
      success: false,
      message: "Registeration failed",
      error: error.message,
    });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    // verify user
    if (!user) {
      return res.status(400).json({ message: "User Not found" });
    }
    // verify otp
    if (user.otp != otp || new Date() > new Date(user.otpExpiry)) {
      return res.status(400).json({ message: "Invalid or Expiry OTP" });
    }

    // update user
    Object.assign(user, { isVerified: true, otp: null, otpExpiry: null });

    await user.save();

    res.status(200).json({
      message: "OTP is verified",
    });
  } catch (error) {
    console.log("Error in verifyotp: ", error.message);
    res.status(400).json({
      message: "Error in verifying OTP",
      error: error.message,
    });
  }
};

export const completeProfile = async (req, res) => {
  try {
    const { department, stream, semester, year, rollNo } = req.body;
    const user = await User.findOne({ _id: req.user.id });
    if (!user) {
      return res.status(404).json({
        message: "User is not Verified",
      });
    }

    Object.assign(user, {
      department,
      stream,
      semester,
      year,
      rollNo,
      isProfileComplete: true,
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: "User profile completed",
      user
    });
  } catch (error) {
    console.log("Error in completeprofile: ", error.message);
    res.status(400).json({
      message: "Error in completeProfile",
      error: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    // check user is verified
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email with OTP",
      });
    }

    // check password
    const matched = await bcrypt.compare(password, user.password);
    if (!matched) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // token create
    const token = await jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );
    const option = {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    };
    res.cookie("token", token, option);

    const { password: _, ...userResponse } = user.toObject();
    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: userResponse,
    });
  } catch (error) {
    console.log("Error in login: ", error.message);
    return res.status(500).json({
      success: false,
      message: "Error in Login",
      error: error.message,
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Execute getProfile successfully",
      user,
    });
  } catch (error) {
    console.log("Error in get profile: ", error.message);
    return res.status(500).json({
      success: false,
      message: "Error in get profile",
      error: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      department,
      stream,
      semester,
      academicYear,
      rollNumber,
    } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== user.email.toLowerCase()) {
        if (user.role === "user") {
          return res.status(400).json({
            message: "Students are not allowed to change their email address",
          });
        }
        if (
          await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } })
        ) {
          return res.status(400).json({ message: "Email already in use" });
        }
        user.email = normalizedEmail;
      }
    }
    if (phone) {
      const cleanPhone = phone.toString().replace(/\D/g, "");
      if (cleanPhone.length !== 10) {
        return res
          .status(400)
          .json({ message: "Mobile number must be exactly 10 digits" });
      }
      user.phone = cleanPhone;
    }

    if (name) user.name = name;
    if (department) user.department = department;
    if (stream) user.stream = stream;
    if (semester) user.semester = semester;
    if (academicYear) user.year = academicYear;
    if (rollNumber) user.rollNo = rollNumber;

    await user.save();
    res
      .status(200)
      .json({ success: true, message: "Profile updated successfully", user });
  } catch (error) {
    console.error("Error updating profile:", error);
    res
      .status(500)
      .json({ message: "Error updating profile", error: error.message });
  }
};

// to get all student (admin)
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({
      role: "user",
      isVerified: true,
      isProfileCompleted: true,
    }).select("-password");
    res.status(200).json({ success: true, users });
  } catch (error) {
    console.log("Error in getUsers: ", error.message);
    res.status(500).json({
      success: false,
      message: "Error in getUsers",
      error: error.message,
    });
  }
};

export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(400).json({
        success: false,
        message: "User Already exist",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: "admin",
      isVerified: true,
    });
    const { password: _, ...userResponse } = user.toObject();
    res.status(201).json({
      success: true,
      message: "Admin Registered successfully",
      user: userResponse,
    });
  } catch (error) {
    console.log("Error in Admin registeration: ", error.message);
    res.status(500).json({
      success: false,
      message: "Error in Admin registeration",
      error: error.message,
    });
  }
};

export const logout = async (req, res) => {
  try {
    const options = {
      httpOnly: true,
      maxAge: 0,
    };
    res.clearCookie("token", options);
    res.status(200).json({
      success: true,
      message: "Logout successfully",
    });
  } catch (error) {
    console.log("Error in logout: ", error.message);
    res.status(500).json({
      success: false,
      message: "Error in logout",
      error: error.message,
    });
  }
};
