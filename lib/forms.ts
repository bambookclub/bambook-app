export const field = (form: FormData, name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
export const isId = (v: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
