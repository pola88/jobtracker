/** Every repository query is scoped to its owner. */
export type UserScoped<T = object> = T & { userId: string };

export type UserScopedId = UserScoped<{ id: string }>;

export type UserScopedInterview = UserScoped<{ interviewId: string }>;
