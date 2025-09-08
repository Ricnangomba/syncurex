-- Add doctor/GP contact information to med_profiles table
ALTER TABLE public.med_profiles 
ADD COLUMN doctor_name text,
ADD COLUMN doctor_phone text,
ADD COLUMN doctor_email text,
ADD COLUMN doctor_specialty text,
ADD COLUMN emergency_contact_name text,
ADD COLUMN emergency_contact_phone text,
ADD COLUMN emergency_contact_relationship text;