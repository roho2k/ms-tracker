import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginError } from "@/components/auth/LoginError";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">MS Tracker</CardTitle>
          <CardDescription>
            Sign in with your Google account to access your email data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Suspense>
            <LoginError />
          </Suspense>
          <GoogleSignInButton />
        </CardContent>
      </Card>
    </div>
  );
}
