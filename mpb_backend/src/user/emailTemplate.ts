interface EmailTemplateProps {
  firstName: string;
  otp: string;
  purpose: 'login' | 'registration';
  year?: number;
}

export const generateEmailHTML = ({ firstName, otp, purpose, year = new Date().getFullYear() }: EmailTemplateProps): string => {
  const title = purpose === 'login' ? 'Login Verification' : 'Welcome! Verify Your Email';
  const message = purpose === 'login' 
    ? 'Please verify your login by entering the one time pin provided below:'
    : 'Thank you for registering! Please verify your email by entering the one time pin provided below:';

  