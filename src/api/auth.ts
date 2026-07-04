import AuthService from "@/services/auth";
import { useMutation } from "@tanstack/react-query";

const LOGIN_KEY = ['login_key'];
// const SEND_OTP_KEY = ['send_otp_key'];
// const RESEND_OTP_KEY = ['resend_otp_key'];
// const VERIFY_OTP_KEY = ['verify_otp_key'];
// const RESET_PASSWORD_KEY = ['reset_password_key'];
// const LOGOUT_KEY = ['logout_key'];

const authService = new AuthService();

// Hook for user login mutation
export const useLoginMutation = () => {
    return useMutation({
        mutationKey: LOGIN_KEY,
        mutationFn: (data: any) => authService.login(data)
    });
};

// Hook to send OTP
// export const useSendOtpMutation = () => {
//     return useMutation({
//         mutationKey: SEND_OTP_KEY,
//         mutationFn: (data: any) => authService.sendOtp(data)
//     });
// };

// // Hook to send Resend OTP
// export const useResendOtpMutation = () => {
//     return useMutation({
//         mutationKey: RESEND_OTP_KEY,
//         mutationFn: (data: any) => authService.resendOtp(data)
//     });
// };

// // Hook to verify OTP entered by user
// export const useVerifyOtpMutation = () => {
//     return useMutation({
//         mutationKey: VERIFY_OTP_KEY,
//         mutationFn: (data: any) => authService.verifyOtp(data)
//     });
// };

// // Hook to reset user password after OTP verification
// export const useResetPasswordMutation = () => {
//     return useMutation({
//         mutationKey: RESET_PASSWORD_KEY,
//         mutationFn: (data: any) => authService.resetPassword(data)
//     });
// };

// export const useLogoutMutation = () => {
//     return useMutation({
//         mutationKey: LOGOUT_KEY,
//         mutationFn: (data: any) => authService.logout(data)
//     });
// };