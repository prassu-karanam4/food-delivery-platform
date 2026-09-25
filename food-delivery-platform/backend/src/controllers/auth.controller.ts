import bcrypt from "bcryptjs";
import User from "@/models/User";
import Restaurant from "@/models/Restaurant";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";
import { generateOtp, storeOtp, verifyOtp as checkOtp } from "@/utils/otp";
import { signAuthTokens, verifyRefreshToken } from "@/utils/jwt";
import { logger } from "@/config/logger";

/**
 * Sends an OTP for customer phone login. In production this would call
 * Firebase Auth / an SMS provider; here it stores the code in Redis and
 * logs it, matching the frontend's demo-mode transparency.
 */
export const sendOtp = catchAsync(async (req, res) => {
  const { phoneNumber } = req.body;

  const otp = generateOtp();
  await storeOtp(phoneNumber, otp);

  logger.info(`OTP for ${phoneNumber}: ${otp} (would be sent via SMS in production)`);

  sendSuccess(res, 200, { message: "OTP sent", ...(process.env.NODE_ENV !== "production" ? { devOtp: otp } : {}) });
});

export const verifyOtp = catchAsync(async (req, res) => {
  const { phoneNumber, otp } = req.body;

  const isValid = await checkOtp(phoneNumber, otp);
  if (!isValid) throw ApiError.unauthorized("Incorrect or expired OTP");

  let user = await User.findOne({ phoneNumber, role: "customer" });
  const isNewUser = !user;

  if (!user) {
    user = await User.create({ phoneNumber, role: "customer" });
  }
  user.lastLoginAt = new Date();
  await user.save();

  const tokens = signAuthTokens({ sub: user.id, role: "customer" });
  sendSuccess(res, 200, { user, isNewUser, ...tokens });
});

export const restaurantLogin = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, role: "restaurant" }).select("+passwordHash").populate("restaurant");
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = signAuthTokens({ sub: user.id, role: "restaurant" });
  sendSuccess(res, 200, { user, ...tokens });
});

export const registerRestaurantOwner = catchAsync(async (req, res) => {
  const { email, password, restaurantName, area, cuisines } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict("An account with this email already exists");

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, passwordHash, role: "restaurant", name: restaurantName });

  const restaurant = await Restaurant.create({
    owner: user.id,
    name: restaurantName,
    slug: restaurantName.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
    image: "https://images.unsplash.com/photo-1745368036244-eda2fcbb9d45?w=800&h=600&q=80&auto=format&fit=crop",
    cuisines,
    area,
    location: { type: "Point", coordinates: [0, 0] },
  });

  user.restaurant = restaurant.id;
  await user.save();

  const tokens = signAuthTokens({ sub: user.id, role: "restaurant" });
  sendSuccess(res, 201, { user, restaurant, ...tokens });
});

export const adminLogin = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, role: "admin" }).select("+passwordHash");
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    throw ApiError.unauthorized("Invalid admin credentials");
  }

  const tokens = signAuthTokens({ sub: user.id, role: "admin" });
  sendSuccess(res, 200, { user, ...tokens });
});

export const refreshToken = catchAsync(async (req, res) => {
  const { refreshToken: token } = req.body;

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  const tokens = signAuthTokens(payload);
  sendSuccess(res, 200, tokens);
});
