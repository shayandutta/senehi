import { otpEmail } from "@/email/otpEmail";
import { connectDB } from "@/lib/databaseConnection";
import { catchError, generateOTP, response } from "@/lib/helperFunction";
import { sendMail } from "@/lib/sendMail";
import { zSchema } from "@/lib/zodSchema";
import OTPModel from "@/models/Otp.model";
import UserModel from "@/models/User.model";

export async function POST(request) {
    try {
        await connectDB()
        // validation schema
        const validationSchema = zSchema.pick({
            name: true, email: true, password: true
        })

        const payload = await request.json()

        const validatedData = validationSchema.safeParse(payload)

        if (!validatedData.success) {
            return response(false, 401, 'Invalid or missing input field.', validatedData.error)
        }

        const { name, email, password } = validatedData.data

        // check already registered user
        const checkUser = await UserModel.exists({ email })
        if (checkUser) {
            return response(true, 409, 'User already registered.')
        }

        // new registration

        const NewRegistration = new UserModel({
            name, email, password
        })

        await NewRegistration.save()

        // otp generation
        await OTPModel.deleteMany({ email })  // deleting old otps

        const otp = generateOTP()

        const otpEmailStatus = await sendMail("Your registration verification code.", email, otpEmail(otp))
        if (!otpEmailStatus.success) {
            return response(false, 500, 'Something went wrong.')
        }

        const newOtpData = new OTPModel({
            email, otp
        })

        await newOtpData.save()

        return response(true, 200, 'Registration success, please verify OTP sent to your email.')

    } catch (error) {
        return catchError(error)
    }
}
