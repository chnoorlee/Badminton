import { Injectable } from '@nestjs/common';
import { generate, type GenerateMessage } from '@open-dy/ai_coding_sdk/ai_platform_llm';

@Injectable()
export class AppService {
  /**
   * 模板示例接口方法。
   * 正式业务逻辑应放入独立业务模块，例如 src/horoscope/。
   */
  private async callLLM(
    userInput: string,
    systemPrompt?: string,
    delegateToken?: string,
  ): Promise<string> {
    // 请根据用户选择的模型进行替换
    const modelTenant = 'all';
    const modelKey = 'doubao-seed-2.0-lite-260215';

    if (!modelTenant) {
      throw new Error('请替换modelTenant的值');
    }
    if (!modelKey) {
      throw new Error('请替换modelKey的值');
    }

    const messages: GenerateMessage[] = [];

    if (systemPrompt) {
      messages.push({
        Role: 'assistant',
        Content: systemPrompt,
      });
    }

    messages.push({
      Role: 'user',
      Content: userInput,
    });

    const response = await generate(
      {
        Messages: messages,
        ModelTenant: modelTenant,
        ModelKey: modelKey,
        Params: {
          Temperature: 0.7,
          MaxTokens: 1024,
        },
        Source: 4,
      },
      {
        accessToken: delegateToken,
      },
    );

    if (response.err_no !== 0) {
      console.error('LLM调用失败:', response);
      throw new Error(response.err_msg || 'ai_platform_llm_error');
    }
    return response.data?.Message?.Content ?? '';
  }

  async getHello(useLLM?: boolean, delegateToken?: string): Promise<{ message: string }> {
    if (useLLM) {
      try {
        const message = await this.callLLM('请给出一个有趣的问候语', '你是一个友好的助手', delegateToken);
        return { message };
      } catch (error: unknown) {
        console.error('LLM调用失败:', error);
      }
    }

    return { message: 'Hello World!' };
  }
}
