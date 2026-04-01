export type SessionUser = {
  id: string;
  email: string;
  username?: string | null;
  full_name?: string | null;
  role: string;
  created_at: string;
};

export type TokenResponse = {
  access_token: string;
  token_type: "bearer";
};
