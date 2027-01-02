-- ===================================================
-- 1. EXTENSIONS & SCHEMA SETUPS
-- ===================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===================================================
-- 2. ALL CORE TABLES (Base Tables First)
-- ===================================================

-- PROFILES (Must exist first before other tables reference it)
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email text,
    name text,
    role text DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    xp integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- COURSES
CREATE TABLE IF NOT EXISTS public.courses (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    title text NOT NULL,
    description text,
    level text, -- 'beginner', 'intermediate', 'advanced'
    thumbnail text,
    created_at timestamp with time zone DEFAULT now()
);

-- LESSONS
CREATE TABLE IF NOT EXISTS public.lessons (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    content text, -- markdown or HTML
    order_index integer NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- USER PROGRESS
CREATE TABLE IF NOT EXISTS public.user_progress (
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL,
    completed boolean DEFAULT false,
    score integer,
    updated_at timestamp with time zone DEFAULT now(),
    PRIMARY KEY (user_id, lesson_id)
);

-- QUIZ RESULTS
CREATE TABLE IF NOT EXISTS public.quiz_results (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL,
    score integer NOT NULL,
    answers jsonb,
    created_at timestamp with time zone DEFAULT now()
);

-- CHAT MESSAGES
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    role text NOT NULL CHECK (role IN ('user', 'assistant')),
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.achievements (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    title text NOT NULL,
    description text NOT NULL,
    icon text NOT NULL, 
    condition_type text NOT NULL, -- 'lesson_count', 'quiz_score', 'total_xp'
    condition_value integer NOT NULL,
    xp_reward integer NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- USER ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.user_achievements (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    achievement_id uuid REFERENCES public.achievements(id) ON DELETE CASCADE NOT NULL,
    unlocked_at timestamp with time zone DEFAULT now(),
    UNIQUE(user_id, achievement_id)
);

-- COMMENTS
CREATE TABLE IF NOT EXISTS public.comments (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- STUDY GROUPS
CREATE TABLE IF NOT EXISTS public.study_groups (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    name text NOT NULL,
    description text,
    created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- GROUP MEMBERS
CREATE TABLE IF NOT EXISTS public.group_members (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    group_id uuid REFERENCES public.study_groups(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    joined_at timestamp with time zone DEFAULT now(),
    UNIQUE(group_id, user_id)
);

-- GROUP MESSAGES
CREATE TABLE IF NOT EXISTS public.group_messages (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    group_id uuid REFERENCES public.study_groups(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- PERFORMANCE INDEXING
CREATE INDEX IF NOT EXISTS profiles_created_at_idx ON public.profiles (created_at DESC);


-- ===================================================
-- 3. ROW LEVEL SECURITY (RLS) ACTIVATION
-- ===================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_messages ENABLE ROW LEVEL SECURITY;


-- ===================================================
-- 4. ROW LEVEL SECURITY POLICIES
-- ===================================================

-- PROFILES Policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update other users" ON public.profiles;
DROP POLICY IF EXISTS "Admins can delete other users" ON public.profiles;

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can update other users" ON public.profiles FOR UPDATE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can delete other users" ON public.profiles FOR DELETE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') AND id != auth.uid());

-- COURSES Policies
DROP POLICY IF EXISTS "Courses are viewable by everyone." ON public.courses;
DROP POLICY IF EXISTS "Admins can insert courses" ON public.courses;
DROP POLICY IF EXISTS "Admins can update courses" ON public.courses;
DROP POLICY IF EXISTS "Admins can delete courses" ON public.courses;

CREATE POLICY "Courses are viewable by everyone." ON public.courses FOR SELECT USING (true);
CREATE POLICY "Admins can insert courses" ON public.courses FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can update courses" ON public.courses FOR UPDATE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can delete courses" ON public.courses FOR DELETE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- LESSONS Policies
DROP POLICY IF EXISTS "Lessons are viewable by everyone." ON public.lessons;
DROP POLICY IF EXISTS "Admins can insert lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins can update lessons" ON public.lessons;
DROP POLICY IF EXISTS "Admins can delete lessons" ON public.lessons;

CREATE POLICY "Lessons are viewable by everyone." ON public.lessons FOR SELECT USING (true);
CREATE POLICY "Admins can insert lessons" ON public.lessons FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can update lessons" ON public.lessons FOR UPDATE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can delete lessons" ON public.lessons FOR DELETE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- USER PROGRESS Policies
DROP POLICY IF EXISTS "Users can view own progress." ON public.user_progress;
DROP POLICY IF EXISTS "Users can insert own progress." ON public.user_progress;
DROP POLICY IF EXISTS "Users can update own progress." ON public.user_progress;

CREATE POLICY "Users can view own progress." ON public.user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress." ON public.user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own progress." ON public.user_progress FOR UPDATE USING (auth.uid() = user_id);

-- QUIZ RESULTS Policies
DROP POLICY IF EXISTS "Users can view own quiz results." ON public.quiz_results;
DROP POLICY IF EXISTS "Users can insert own quiz results." ON public.quiz_results;

CREATE POLICY "Users can view own quiz results." ON public.quiz_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quiz results." ON public.quiz_results FOR INSERT WITH CHECK (auth.uid() = user_id);

-- CHAT MESSAGES Policies
DROP POLICY IF EXISTS "Users can view own chat messages." ON public.chat_messages;
DROP POLICY IF EXISTS "Users can insert own chat messages." ON public.chat_messages;

CREATE POLICY "Users can view own chat messages." ON public.chat_messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own chat messages." ON public.chat_messages FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ACHIEVEMENTS Policies
DROP POLICY IF EXISTS "Achievements are viewable by everyone." ON public.achievements;
DROP POLICY IF EXISTS "User achievements are viewable by everyone." ON public.user_achievements;
DROP POLICY IF EXISTS "Users can insert own achievements." ON public.user_achievements;

CREATE POLICY "Achievements are viewable by everyone." ON public.achievements FOR SELECT USING (true);
CREATE POLICY "User achievements are viewable by everyone." ON public.user_achievements FOR SELECT USING (true);
CREATE POLICY "Users can insert own achievements." ON public.user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- COMMENTS Policies
DROP POLICY IF EXISTS "Comments are viewable by everyone." ON public.comments;
DROP POLICY IF EXISTS "Users can insert their own comments." ON public.comments;

CREATE POLICY "Comments are viewable by everyone." ON public.comments FOR SELECT USING (true);
CREATE POLICY "Users can insert their own comments." ON public.comments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- STUDY GROUPS Policies
DROP POLICY IF EXISTS "Study groups are viewable by everyone." ON public.study_groups;
DROP POLICY IF EXISTS "Authenticated users can create groups." ON public.study_groups;
DROP POLICY IF EXISTS "Admins can update study groups" ON public.study_groups;
DROP POLICY IF EXISTS "Admins can delete study groups" ON public.study_groups;

CREATE POLICY "Study groups are viewable by everyone." ON public.study_groups FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create groups." ON public.study_groups FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admins can update study groups" ON public.study_groups FOR UPDATE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can delete study groups" ON public.study_groups FOR DELETE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- GROUP MEMBERS Policies
DROP POLICY IF EXISTS "Group members are viewable by everyone." ON public.group_members;
DROP POLICY IF EXISTS "Users can join groups." ON public.group_members;

CREATE POLICY "Group members are viewable by everyone." ON public.group_members FOR SELECT USING (true);
CREATE POLICY "Users can join groups." ON public.group_members FOR INSERT WITH CHECK (auth.uid() = user_id);

-- GROUP MESSAGES Policies
DROP POLICY IF EXISTS "Group messages are viewable by group members." ON public.group_messages;
DROP POLICY IF EXISTS "Group members can send messages." ON public.group_messages;

CREATE POLICY "Group messages are viewable by group members." ON public.group_messages FOR SELECT USING (EXISTS (SELECT 1 FROM public.group_members WHERE group_id = group_messages.group_id AND user_id = auth.uid()));
CREATE POLICY "Group members can send messages." ON public.group_messages FOR INSERT WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = group_messages.group_id AND user_id = auth.uid()));


-- ===================================================
-- 5. FUNCTIONS, TRIGGERS & RPC HELPERS
-- ===================================================

-- Trigger function for automatic profile pipeline synchronization
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role, xp)
  VALUES (
    new.id, 
    new.email, 
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'user',
    0
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Is Admin Validation RPC Helper
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;


-- ===================================================
-- 6. SABISTOK DATA INITIALIZATION (SEEDS)
-- ===================================================

-- Initial Gamified Badges & Achievements
INSERT INTO public.achievements (title, description, icon, condition_type, condition_value, xp_reward) VALUES
('First Step', 'Complete your first lesson', '🚀', 'lesson_count', 1, 50),
('Dedicated Learner', 'Complete 5 lessons', '📚', 'lesson_count', 5, 100),
('Quiz Master', 'Score 100% on a quiz', '💯', 'quiz_score', 5, 200),
('High Achiever', 'Reach 500 XP', '🏆', 'total_xp', 500, 300)
ON CONFLICT DO NOTHING;

-- Trading & Investment Group Seeds
INSERT INTO public.study_groups (name, description) VALUES
('NGX Long-Term Investors', 'Discussing blue-chip value plays, long-term capital compounding, and dividend portfolios on the Nigerian Exchange.'),
('Dividend Hunters Club', 'Spotting high dividend yield opportunities, tracing payout histories, and breaking down corporate yield declarations.'),
('Penny Stock & Growth Traders', 'Analyzing micro-cap stocks, growth breakouts, and structural volume spikes across local equities.')
ON CONFLICT DO NOTHING;

-- Sabistok Financial Education Courses
INSERT INTO public.courses (id, title, description, level, thumbnail) VALUES
('c0000000-0000-0000-0000-000000000001', 'NGX Basics', 'What is the stock exchange? How shares work. Bulls, bears, and market cycles decoded in plain English.', 'Beginner', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80'),
('c0000000-0000-0000-0000-000000000002', 'How to Invest', 'Opening your brokerage account, placing market vs limit orders, and building your very first portfolio skeleton.', 'Intermediate', 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=800&q=80'),
('c0000000-0000-0000-0000-000000000003', 'Key Terms Decoded', 'EPS, P/E ratios, dividend yields, ROE, and market capitalization parsed for regular everyday people.', 'Advanced', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80'),
('c0000000-0000-0000-0000-000000000004', 'Fundamental Analysis', 'Learn to trace balance sheets, navigate local corporate financial disclosures, and value stocks like a professional.', 'Beginner', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'),
('c0000000-0000-0000-0000-000000000005', 'Market Mechanics', 'Deconstructing NGX trading hours, the T+3 settlement pipeline, tracking index tracking data, and assessing corporate adjustments.', 'Intermediate', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80'),
('c0000000-0000-0000-0000-000000000006', 'Investment Strategies', 'Deploying buy-and-hold methodologies, dollar-cost averaging formulas, and sector rotation strategies built specifically for the local macroeconomic context.', 'Advanced', 'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80')
ON CONFLICT (id) DO NOTHING;

-- Bite-Sized Micro Lessons
-- Course 1: NGX Basics
INSERT INTO public.lessons (course_id, title, content, order_index) VALUES
('c0000000-0000-0000-0000-000000000001', 'What is a Stock?', 'Demystifying corporate fractional ownership tokens. Buying a share means buying an actual fractional asset slice of an operational business infrastructure.', 1),
('c0000000-0000-0000-0000-000000000001', 'Demystifying the NGX', 'An anatomy of the Nigerian Exchange Group. Tracing its transformation into a marketplace connecting capitalization demands with retail fractional assets.', 2),
('c0000000-0000-0000-0000-000000000001', 'The Architecture of Equity Returns', 'Understanding capital appreciation parameters vs direct corporate dividend payout allocations.', 3),
('c0000000-0000-0000-0000-000000000001', 'Bulls vs Bears Defined', 'Dissecting market trends: running with upward optimization vectors vs defending structural positions during down-cycle bear trends.', 4),
('c0000000-0000-0000-0000-000000000001', 'Market Inflation Realities', 'How leaving capital idle in traditional bank structures erodes purchasing power vs utilizing equity indexing parameters to survive hyper-inflation metrics.', 5),
('c0000000-0000-0000-0000-000000000001', 'Primary vs Secondary Markets', 'Differentiating Initial Public Offerings (IPOs) on the primary block from daily transactional matching systems across standard retail blocks.', 6);

-- Course 2: How to Invest
INSERT INTO public.lessons (course_id, title, content, order_index) VALUES
('c0000000-0000-0000-0000-000000000002', 'Choosing a SEC-Regulated Broker', 'Evaluating digital application entry nodes ensuring custody clearing channels map directly to verified security oversight networks.', 1),
('c0000000-0000-0000-0000-000000000002', 'Anatomy of the CSCS Account', 'Understanding Central Securities Clearing System functionality — your structural digital vault safeguarding asset ownership documentation independently.', 2),
('c0000000-0000-0000-0000-000000000002', 'Market Orders vs Limit Orders', 'Instant order clearing matching current market pricing metrics vs specifying defensive price ceilings to prevent buy-slippage anomalies.', 3),
('c0000000-0000-0000-0000-000000000002', 'Funding Your Digital Account', 'Bypassing transactional friction using direct bank settlement corridors safely linking retail accounts to custodial holding assets.', 4),
('c0000000-0000-0000-0000-000000000002', 'Executing Your First Trade', 'A walkthrough clicking processing nodes, tracking transactional feedback pipelines, and verifying inventory balance assignments.', 5),
('c0000000-0000-0000-0000-000000000002', 'Transaction Fee Overviews', 'Tracking SEC registry metrics, stamp-duty charges, clearing premiums, and baseline broker execution commissions on allocations.', 6);

-- Course 3: Key Terms Decoded
INSERT INTO public.lessons (course_id, title, content, order_index) VALUES
('c0000000-0000-0000-0000-000000000003', 'Earnings Per Share (EPS)', 'Calculating net localized corporate yield values divided evenly against outstanding equity float allocations.', 1),
('c0000000-0000-0000-0000-000000000003', 'The Price-to-Earnings Ratio', 'Evaluating capitalization metrics to assess multiyear repayment terms under current structural pricing configurations.', 2),
('c0000000-0000-0000-0000-000000000003', 'Dividend Yield Calculations', 'Assessing annualized return percentages based on corporate cash distributions relative to per-unit acquisition metrics.', 3),
('c0000000-0000-0000-0000-000000000003', 'Return on Equity (ROE)', 'Parsing efficiency rates showing how effectively management channels baseline shareholder equity values into operational scaling margins.', 4),
('c0000000-0000-0000-0000-000000000003', 'Market Capitalization Scalings', 'Multiplying current transactional item valuations against total public supply distributions to group macro blue-chips from volatile micro assets.', 5),
('c0000000-0000-0000-0000-000000000003', 'Book Value vs Market Value', 'Contrasting raw hard balance sheet net asset estimations against volatile psychological appraisal values shifting daily inside trading bars.', 6);

-- Course 4: Fundamental Analysis
INSERT INTO public.lessons (course_id, title, content, order_index) VALUES
('c0000000-0000-0000-0000-000000000004', 'Sourcing Annual Financial Reports', 'Navigating corporate information repositories and identifying statutory filings on the investor relations sections of public directories.', 1),
('c0000000-0000-0000-0000-000000000004', 'The Balance Sheet Breakdown', 'Auditing the balance between liquid capital reserves, manufacturing assets, structural operational debts, and equity margins.', 2),
('c0000000-0000-0000-0000-000000000004', 'Income Statement Analysis', 'Tracing raw top-line revenue flows down through distribution expenses to confirm clean net operational profit generation.', 3),
('c0000000-0000-0000-0000-000000000004', 'Evaluating Cash Flow Health', 'Distinguishing paper accounting configurations from actual cash flow running through day-to-day corporate accounts.', 4),
('c0000000-0000-0000-0000-000000000004', 'Spotting Corporate Red Flags', 'Identifying anomalies like escalating debt loads paired with declining revenues, tracking shifting auditor notes, and checking sudden margin contractions.', 5),
('c0000000-0000-0000-0000-000000000004', 'The Pricing Power Index', 'Analyzing consumer staples and defensive business models that can raise prices to track regional inflation without losing structural customer retention.', 6);

-- Course 5: Market Mechanics
INSERT INTO public.lessons (course_id, title, content, order_index) VALUES
('c0000000-0000-0000-0000-000000000005', 'NGX Operational Hours', 'Navigating execution sessions: pre-open order alignment parameters, primary intra-day execution bands, and close balancing blocks.', 1),
('c0000000-0000-0000-0000-000000000005', 'Understanding T+3 Settlement', 'Tracing the operational timeline: why capital conversions require three transactional days to finalize asset custody transfers through the clearing pipeline.', 2),
('c0000000-0000-0000-0000-000000000005', 'Corporate Actions Demystified', 'Tracking tracking mechanics around interim dividend payouts, scrip dividend reinvestments, share splits, and asset consolidation events.', 3),
('c0000000-0000-0000-0000-000000000005', 'The Qualification Date Anchor', 'Decoding the precise registry closure dates that determine your eligibility for corporate dividend payouts.', 4),
('c0000000-0000-0000-0000-000000000005', 'Tracking the All-Share Index', 'Using macroeconomic baseline indexes to check if your personal assets are beating general structural trends.', 5),
('c0000000-0000-0000-0000-000000000006', 'Circuit Breakers and Price bands', 'How security layers step in to pause extreme, highly volatile down-spikes on trading boards.', 6);

-- Course 6: Investment Strategies
INSERT INTO public.lessons (course_id, title, content, order_index) VALUES
('c0000000-0000-0000-0000-000000000006', 'The Long-Term Compounding Playbook', 'The mechanics of using patience and time to build generational asset scale without checking daily chart fluctuations.', 1),
('c0000000-0000-0000-0000-000000000006', 'Dollar-Cost Averaging Formula', 'Spreading entry allocations into regular monthly asset batches to turn macro volatility into structural cost advantages.', 2),
('c0000000-0000-0000-0000-000000000006', 'Dividend Reinvestment (DRIP)', 'Using direct cash dividend payouts to auto-buy more fractional assets, compounding your share total over time.', 3),
('c0000000-0000-0000-0000-000000000006', 'Sector Rotation Frameworks', 'Shifting positioning indices toward banking, infrastructure, or telecom networks to mirror broader economic cycles.', 4),
('c0000000-0000-0000-0000-000000000006', 'Building Your Risk Safety Net', 'Sizing entries intelligently to match your personal cash needs, keeping your capital safe from emotional market exits.', 5),
('c0000000-0000-0000-0000-000000000006', 'The Portfolio Review Ritual', 'Running periodic health checks on your asset weights to adjust your holdings and lock in stable long-term yields.', 6);


-- ===================================================
-- 7. DIAGNOSTICS & ADMINISTRATIVE ACCESS CONTROL
-- ===================================================

-- Diagnostic Stage 1: Check baseline metrics before applying upsert logic
SELECT 'BEFORE' as stage, id, email, role FROM public.profiles WHERE email = 'elakhe.ephraim.9@gmail.com';

-- Force direct upgrade status across any pre-populated active rows
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'elakhe.ephraim.9@gmail.com';

-- Idempotent registration injection framework from structural auth context logs
INSERT INTO public.profiles (id, email, role, xp, created_at)
SELECT id, email, 'admin', 1000, now()
FROM auth.users
WHERE email = 'elakhe.ephraim.9@gmail.com'
ON CONFLICT (id) DO UPDATE 
SET role = 'admin';

-- Diagnostic Stage 2: Profile mapping results verification inside execution tab logs
SELECT 'AFTER' as stage, id, email, role FROM public.profiles WHERE email = 'elakhe.ephraim.9@gmail.com';

-- Diagnostic Stage 3: Verification log ensuring existence inside underlying authentication infrastructure
SELECT 'AUTH_USER' as stage, id, email FROM auth.users WHERE email = 'elakhe.ephraim.9@gmail.com';