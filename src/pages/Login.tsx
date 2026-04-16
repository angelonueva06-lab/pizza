import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Pizza, LogIn, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate(-1); // Go back to previous page
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "Failed to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center min-h-[calc(100vh-150px)] px-4 bg-cream">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="rounded-none border-2 border-border-custom bg-white shadow-2xl overflow-hidden">
          <div className="h-4 bg-primary-red w-full border-b-4 border-gold" />
          <CardHeader className="text-center space-y-6 pt-12 pb-8">
            <div className="h-20 w-20 bg-soft-gray rounded-none border-2 border-border-custom flex items-center justify-center mx-auto text-primary-red">
              <Pizza className="h-12 w-12" />
            </div>
            <div className="space-y-3 px-6">
              <CardTitle className="text-4xl font-serif italic text-primary-red">Welcome Back</CardTitle>
              <CardDescription className="text-[10px] uppercase tracking-[3px] font-bold text-muted-foreground leading-relaxed">
                Sign in to your King's Pizza account to access your orders and tracking profile.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-10 space-y-8">
            <Button 
              onClick={handleGoogleLogin} 
              className="w-full h-16 rounded-none border-2 border-border-custom bg-white hover:bg-soft-gray text-ink font-bold uppercase tracking-widest text-[10px] gap-4 transition-all hover:border-primary-red"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <>
                  <img src="https://www.google.com/favicon.ico" className="h-6 w-6" alt="Google" />
                  Continue with Google
                </>
              )}
            </Button>
            
            {error && (
              <p className="text-[10px] uppercase tracking-widest font-bold text-primary-red text-center bg-red-50 p-4 border-2 border-primary-red/20">
                {error}
              </p>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t-2 border-soft-gray" />
              </div>
              <div className="relative flex justify-center text-[9px] uppercase tracking-[4px] font-bold">
                <span className="bg-white px-4 text-muted-foreground">Secure Access</span>
              </div>
            </div>

            <p className="text-[9px] text-center text-muted-foreground uppercase tracking-widest leading-relaxed">
              By signing in, you agree to our <span className="text-primary-red underline">Terms of Service</span> and <span className="text-primary-red underline">Privacy Protocols</span>.
            </p>
          </CardContent>
          <div className="h-2 bg-ink w-full" />
        </Card>
      </motion.div>
    </div>
  );
}
