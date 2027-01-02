-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  email text NOT NULL,
  full_name text,
  age_range text,
  goal text,
  knowledge_level text,
  monthly_savings text,
  traffic_source text,
  device_type text,
  country text DEFAULT 'Nigeria'::text,
  xp integer DEFAULT 0,
  level integer DEFAULT 1,
  badges ARRAY DEFAULT '{}'::text[],
  completed_modules ARRAY DEFAULT '{}'::integer[],
  onboarding_completed boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  last_active timestamp with time zone DEFAULT now(),
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.quiz_attempts (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  module_id integer NOT NULL,
  score integer NOT NULL,
  total_questions integer NOT NULL,
  passed boolean NOT NULL,
  xp_earned integer DEFAULT 0,
  bonus_xp integer DEFAULT 0,
  time_taken integer,
  attempt_number integer DEFAULT 1,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT quiz_attempts_pkey PRIMARY KEY (id),
  CONSTRAINT quiz_attempts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.lesson_progress (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  module_id integer NOT NULL,
  lesson_id integer NOT NULL,
  completed boolean DEFAULT false,
  time_spent integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT lesson_progress_pkey PRIMARY KEY (id),
  CONSTRAINT lesson_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.analytics_events (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  event_type text NOT NULL,
  event_data jsonb DEFAULT '{}'::jsonb,
  page text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT analytics_events_pkey PRIMARY KEY (id),
  CONSTRAINT analytics_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.email_log (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  email_type text NOT NULL,
  recipient_email text NOT NULL,
  sent_at timestamp with time zone DEFAULT now(),
  status text DEFAULT 'sent'::text,
  CONSTRAINT email_log_pkey PRIMARY KEY (id),
  CONSTRAINT email_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.feedback (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  most_useful text,
  improve_or_add text,
  would_recommend text CHECK (would_recommend = ANY (ARRAY['definitely'::text, 'maybe'::text, 'not_yet'::text])),
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT feedback_pkey PRIMARY KEY (id),
  CONSTRAINT feedback_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);