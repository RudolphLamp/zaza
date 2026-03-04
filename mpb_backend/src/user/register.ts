import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { pool } from "./db";

export const register = async (req: Request, res: Response) => {
  try {
    const {
      south_african_id,
      first_name,
      last_name,
      email,
      password,
      phone_number,
      home_address
    } = req.body;

    if (!south_african_id || !email || !password) {
      return res.status(400).json({
        error: "south_african_id, email and password are required"
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `
      INSERT INTO users (
        south_african_id,
        password_hash,
        first_name,
        last_name,
        email,
        phone_number,
        home_address
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING south_african_id, first_name, last_name, email
      `,
      [
        south_african_id,
        password_hash,
        first_name,
        last_name,
        email,
        phone_number,
        home_address
      ]
    );

    res.status(201).json({
      message: "User registered successfully",
      user: result.rows[0]
    });

  } catch (error: any) {

    if (error.code === "23505") {
      return res.status(409).json({
        error: "User already exists"
      });
    }

    console.error(error);

    res.status(500).json({
      error: "Registration failed"
    });
  }
};