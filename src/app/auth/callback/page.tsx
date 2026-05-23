"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    async function finalizeAuth() {
      try {
        console.log('Auth callback landed — attempting to finalize session');

        // Some versions of the Supabase JS client expose a helper to parse the URL
        // after an OAuth redirect (getSessionFromUrl). It may not exist on all
        // SDK versions, so call it dynamically and fall back to checking the
        // session directly.
        try {
          const maybeFn = (supabase.auth as any).getSessionFromUrl;
          if (typeof maybeFn === 'function') {
            console.log('Calling supabase.auth.getSessionFromUrl()');
            const { data, error } = await maybeFn({ storeSession: true });
            console.log('getSessionFromUrl result:', { data, error });
            if (error) {
              console.error('Error processing auth callback:', error);
              router.replace('/login');
              return;
            }
            // Get user data and redirect based on role
            const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
            if (userError || !currentUser) {
              console.error('Error getting user:', userError);
              router.replace('/login');
              return;
            }
            
            // Fetch user's role from profiles table
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('role')
              .eq('id', currentUser.id)
              .single();
              
            if (profileError || !profile) {
              console.error('Error getting user profile:', profileError);
              router.replace('/login');
              return;
            }
            
            // Redirect based on role
            if (profile.role === 'admin') {
              router.replace('/admin/dashboard');
            } else if (profile.role === 'instructor') {
              router.replace('/instructor/dashboard');
            } else {
              router.replace('/student/dashboard');
            }
            return;
          }
        } catch (err) {
          console.warn('getSessionFromUrl not available or failed:', err);
        }

        // Fallback: check if a session is already available after redirect
        try {
          const { data: { session }, error: sessionErr } = await supabase.auth.getSession();
          console.log('Fallback getSession result:', { session, sessionErr });
          if (session && session.user) {
            // Fetch user's role from profiles table
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('role')
              .eq('id', session.user.id)
              .single();
              
            if (profileError || !profile) {
              console.error('Error getting user profile:', profileError);
              router.replace('/login');
              return;
            }
            
            // Redirect based on role
            if (profile.role === 'admin') {
              router.replace('/admin/dashboard');
            } else if (profile.role === 'instructor') {
              router.replace('/instructor/dashboard');
            } else {
              router.replace('/student/dashboard');
            }
            return;
          }
          // If no session, still redirect to login to allow user to retry
          router.replace('/login');
          return;
        } catch (err) {
          console.error('Fallback session check failed:', err);
          router.replace('/login');
          return;
        }
      } catch (err) {
        console.error('Unexpected error handling auth callback:', err);
        router.replace('/');
      }
    }

    finalizeAuth();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-lg font-medium">Signing you in…</h2>
        <p className="mt-2 text-sm text-muted-foreground">Completing authentication with the provider.</p>
      </div>
    </div>
  );
}
