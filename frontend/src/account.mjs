const messages = {
  'Username unavailable': ['用户名已被使用，请换一个。', 'That username is taken. Choose another.'],
  'Invalid login or disabled account': ['用户名或密码不正确，或账户已停用。', 'Incorrect username or password, or this account is disabled.'],
  'Current password is incorrect': ['当前密码不正确。', 'Incorrect current password.'],
  'Choose a different password.': ['新密码不能与当前密码相同。', 'Choose a different password.'],
  name: ['用户名需为 3–32 位，只能使用英文字母、数字、下划线、点和短横线。', 'Use 3–32 letters (A–Z), numbers, underscores, dots or hyphens.'],
  password: ['密码需为 10–128 个字符。', 'Use 10–128 characters for your password.'],
  match: ['两次输入的密码不一致。', 'The passwords do not match.'],
}
export function accountError(code, zh) {
  const fallback = ['暂时无法连接服务，请重试。', 'Service unavailable. Try again.']
  return (messages[code] || fallback)[zh ? 0 : 1]
}

export function validateCredentials(name, password, confirmation) {
  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(name.trim())) return 'name'
  const length = Array.from(password).length
  if (length < 10 || length > 128) return 'password'
  if (confirmation !== undefined && password !== confirmation) return 'match'
  return ''
}
