import bcrypt from "bcrypt";
import config from "../config/index.js";

export const hashPassword = async (newPassword) => {

  return await bcrypt.hash(newPassword, Number(config.bcrypt_salt_rounds));

};

export const compareUserPassword = async (userPassword,storedPassword) => {

  return await bcrypt.compare(userPassword,storedPassword);
}

