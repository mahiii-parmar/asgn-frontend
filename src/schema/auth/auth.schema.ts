import * as Yup from 'yup';

// login schema
export const loginSchema = Yup.object({
    // usernameOrEmail: Yup.string()
    //     .required('Username or Email is required')
    //     .test(
    //         'is-email-or-username',
    //         'Enter a valid email or username',
    //         function (value) {
    //             if (!value) return false;
    //             const isEmail = Yup.string().email().isValidSync(value);
    //             const isUsername = /^[a-zA-Z0-9_]+$/.test(value);
    //             return isEmail || isUsername;
    //         }
    //     ),
    email: Yup.string()
    .email("Enter a valid email")
    .required("Email is a required"),
    password: Yup.string().required('Password is required')
});

const passwordRules = Yup.string()
    .required('Password is required')
    .min(5, 'Password must be at least 5 characters')
    .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    );

// signup schema
export const signupSchema = Yup.object({
    firstName: Yup.string().trim().required('First name is required'),
    lastName: Yup.string().trim().required('Last name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    countryCode: Yup.string().required('Country code is required'),
    mobileNumber: Yup.string()
        .required('Mobile number is required')
        .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number'),
    password: passwordRules,
    confirmPassword: Yup.string()
        .required('Confirm password is required')
        .oneOf([Yup.ref('password')], 'Passwords must match'),
});

// forgot password schema
export const forgotPasswordSchema = Yup.object({
    email: Yup.string().email('Invalid email').required('Email is required')
});

// verify otp schema
export const verifyOtpSchema = Yup.object({
    otp: Yup.string()
        .required('OTP is required')
        .length(6, 'OTP must be 6 digits')
        .matches(/^\d{6}$/, 'OTP must contain only numbers'),
});

// reset password schema
export const resetPasswordSchema = Yup.object({
    email: Yup.string().email('Invalid email').required('Email is required'),
    password: passwordRules,
    confirmPassword: Yup.string()
        .required('Confirm password is required')
        .oneOf([Yup.ref('password')], 'Passwords must match'),
});