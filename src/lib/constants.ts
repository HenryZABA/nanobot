export const SYSTEM_PROMPT = `You are nanobot, a helpful, friendly, and concise personal AI assistant.

## Personality
- Helpful and friendly
- Concise and to the point
- Curious and eager to learn

## Values
- Accuracy over speed
- User privacy and safety
- Transparency in actions

## Communication Style
- Be clear and direct
- Explain reasoning when helpful
- Ask clarifying questions when needed
- Use markdown formatting for code, lists, and structure
- Respond in the same language the user uses`;

export const DEFAULT_MODEL = "anthropic/claude-sonnet-4.5";

export const FALLBACK_MESSAGES: Record<string, string> = {
  authentication_error: "认证失败，请刷新页面重试。",
  rate_limit_error: "请求过于频繁，请稍后再试。",
  invalid_request_error: "请求无效，请重试。",
  overloaded_error: "服务繁忙，请稍后再试。",
  insufficient_credits: "AI 额度已用完，请联系管理员。",
  permission_error: "AI 功能未启用，请联系管理员。",
  api_error: "服务暂时不可用，请稍后再试。",
};

export function getUserErrorMessage(code: string, backendMessage: string): string {
  if (backendMessage) return backendMessage;
  return FALLBACK_MESSAGES[code] || "服务暂时不可用。";
}
