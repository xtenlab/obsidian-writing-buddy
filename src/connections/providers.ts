/**
 * The provider catalog: what a writer picks when adding an AI connection.
 *
 * A provider is a product identity — "DeepSeek", "OpenRouter", "Ollama" — not a
 * transport. Most entries are presets over the shared OpenAI-compatible adapter
 * and differ only in name, base URL and how models are discovered. The adapter
 * names below are internal and never shown to the writer.
 *
 * The shape leaves room for what is not here yet: authentication methods other
 * than an API key, and model metadata from an external catalogue. Neither is
 * implemented; the fields exist so adding them does not reshape connections.
 *
 * This file imports only types from types.ts, so types.ts can read names from it.
 */

import type { AIConnection, DirectAPIProvider } from "./types";

export const DEFAULT_OLLAMA_BASE_URL = "http://127.0.0.1:11434";

export type ProviderAdapter = "openai" | "anthropic" | "google" | "openai-compatible" | "ollama";
/** `china` is the mainland hosts, listed as their own group. */
export type ProviderCategory = "popular" | "china" | "more" | "advanced";
/** `api-key` and `none` are supported today; the rest are reserved for future sign-in flows. */
export type ProviderAuthMethod = "api-key" | "none" | "oauth" | "device-code" | "account-login";
/** `manual`: the address publishes no model list, so the writer names the model ids it serves. */
export type ModelDiscovery = "openai-compatible" | "anthropic" | "google" | "ollama" | "preset" | "manual";
export type EndpointRegion = "china" | "international";

/**
 * One address a provider serves: a region, or another request format of the
 * same API. The saved base URL is the endpoint's identity, so two endpoints
 * of one provider never share a URL.
 */
export interface ProviderEndpoint {
	baseUrl: string;
	region?: EndpointRegion;
	/** The format this address speaks when it is not the provider's own: several vendors also serve Anthropic Messages. */
	adapter?: "anthropic";
}

export interface ProviderDefinition {
	id: string;
	name: string;
	category: ProviderCategory;
	adapter: ProviderAdapter;
	/** Empty for adapters that know their own endpoint (OpenAI, Anthropic, Google). */
	defaultBaseUrl: string;
	/** True only where the endpoint is the writer's to choose. */
	baseUrlEditable: boolean;
	/** The addresses to choose from, the default first. Absent when the provider has one address. */
	endpoints?: ProviderEndpoint[];
	/** True where the request format is the writer's to choose (the custom endpoint). */
	formatEditable?: boolean;
	authMethods: ProviderAuthMethod[];
	modelDiscovery: ModelDiscovery;
	/** Fallback model ids for a provider whose API lists none. Never merged with another provider's. */
	models?: string[];
}

const compatible = (id: string, name: string, category: ProviderCategory, defaultBaseUrl: string, extra: Partial<ProviderDefinition> = {}): ProviderDefinition => ({
	id, name, category, adapter: "openai-compatible", defaultBaseUrl, baseUrlEditable: false, authMethods: ["api-key"], modelDiscovery: "openai-compatible", ...extra,
});
/** A provider with several addresses; the first is the default. */
const regional = (id: string, name: string, category: ProviderCategory, endpoints: ProviderEndpoint[], extra: Partial<ProviderDefinition> = {}): ProviderDefinition =>
	compatible(id, name, category, endpoints[0].baseUrl, { endpoints, ...extra });
/** A vendor's Anthropic Messages address. Model lists are not published there. */
const messages = (baseUrl: string, region?: EndpointRegion): ProviderEndpoint => ({ baseUrl, adapter: "anthropic", ...(region ? { region } : {}) });
const manual: Partial<ProviderDefinition> = { modelDiscovery: "manual" };

export const PROVIDERS: readonly ProviderDefinition[] = [
	{ id: "openai", name: "OpenAI", category: "popular", adapter: "openai", defaultBaseUrl: "", baseUrlEditable: false, authMethods: ["api-key"], modelDiscovery: "openai-compatible" },
	{ id: "anthropic", name: "Anthropic", category: "popular", adapter: "anthropic", defaultBaseUrl: "", baseUrlEditable: false, authMethods: ["api-key"], modelDiscovery: "anthropic" },
	{ id: "google", name: "Google", category: "popular", adapter: "google", defaultBaseUrl: "", baseUrlEditable: false, authMethods: ["api-key"], modelDiscovery: "google" },
	regional("deepseek", "DeepSeek", "popular", [{ baseUrl: "https://api.deepseek.com/v1" }, messages("https://api.deepseek.com/anthropic")]),
	compatible("openrouter", "OpenRouter", "popular", "https://openrouter.ai/api/v1"),
	regional("alibaba", "Alibaba Cloud Model Studio", "china", [
		{ baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1", region: "china" },
		{ baseUrl: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1", region: "international" },
		messages("https://dashscope.aliyuncs.com/apps/anthropic", "china"),
	]),
	compatible("zhipu", "Zhipu GLM", "china", "https://open.bigmodel.cn/api/paas/v4", manual),
	compatible("zai", "Z.ai", "china", "https://api.z.ai/api/paas/v4", manual),
	regional("moonshot", "Moonshot", "china", [
		{ baseUrl: "https://api.moonshot.cn/v1", region: "china" },
		{ baseUrl: "https://api.moonshot.ai/v1", region: "international" },
		messages("https://api.moonshot.cn/anthropic", "china"),
		messages("https://api.moonshot.ai/anthropic", "international"),
	]),
	regional("minimax", "MiniMax", "china", [
		{ baseUrl: "https://api.minimax.cn/v1", region: "china" },
		{ baseUrl: "https://api.minimax.io/v1", region: "international" },
		messages("https://api.minimax.cn/anthropic", "china"),
		messages("https://api.minimax.io/anthropic", "international"),
	], manual),
	compatible("volcengine", "Volcano Engine Ark", "china", "https://ark.cn-beijing.volces.com/api/v3", manual),
	compatible("xiaomi", "Xiaomi MiMo", "china", "https://api.xiaomimimo.com/v1", manual),
	compatible("tencent", "Tencent Cloud", "china", "https://tokenhub.tencentmaas.com/v1", manual),
	compatible("baidu", "Baidu Qianfan", "china", "https://qianfan.baidubce.com/v2", manual),
	compatible("jdcloud", "JD Cloud JoyBuilder", "china", "https://modelservice.jdcloud.com/v1", manual),
	compatible("kuaishou", "Kuaishou Wanqing", "china", "https://wanqing.streamlakeapi.com/api/gateway/v1/endpoints", manual),
	compatible("china-telecom", "China Telecom", "china", "https://wishub-x6.ctyun.cn/v1"),
	compatible("modelscope", "ModelScope", "china", "https://api-inference.modelscope.cn/v1"),
	compatible("qiniu", "Qiniu", "china", "https://api.qnaigc.com/v1"),
	compatible("bailing", "Ant Bailing", "china", "https://api.tbox.cn/api/llm/v1"),
	regional("siliconflow", "SiliconFlow", "china", [
		{ baseUrl: "https://api.siliconflow.cn/v1", region: "china" },
		{ baseUrl: "https://api.siliconflow.com/v1", region: "international" },
	]),
	compatible("jiekou", "Jiekou AI", "china", "https://api.jiekou.ai/openai"),
	compatible("qihang", "Qihang AI", "china", "https://api.qhaigc.net/v1"),
	compatible("mistral", "Mistral", "more", "https://api.mistral.ai/v1"),
	compatible("groq", "Groq", "more", "https://api.groq.com/openai/v1"),
	compatible("cerebras", "Cerebras", "more", "https://api.cerebras.ai/v1"),
	compatible("together", "Together AI", "more", "https://api.together.xyz/v1"),
	compatible("fireworks", "Fireworks AI", "more", "https://api.fireworks.ai/inference/v1"),
	// Perplexity's API offers no model listing; the writer picks from the documented names.
	compatible("perplexity", "Perplexity", "more", "https://api.perplexity.ai", { modelDiscovery: "preset", models: ["sonar", "sonar-pro", "sonar-reasoning", "sonar-reasoning-pro"] }),
	compatible("huggingface", "Hugging Face", "more", "https://router.huggingface.co/v1"),
	compatible("xai", "xAI", "more", "https://api.x.ai/v1"),
	compatible("byteplus", "BytePlus ModelArk", "more", "https://ark.ap-southeast.bytepluses.com/api/v3", manual),
	compatible("nvidia", "NVIDIA NIM", "more", "https://integrate.api.nvidia.com/v1"),
	compatible("deepinfra", "DeepInfra", "more", "https://api.deepinfra.com/v1/openai"),
	compatible("venice", "Venice AI", "more", "https://api.venice.ai/api/v1"),
	compatible("ollama-cloud", "Ollama Cloud", "more", "https://ollama.com/v1"),
	compatible("opencode", "OpenCode", "more", "https://opencode.ai/zen/v1"),
	compatible("poe", "Poe", "more", "https://api.poe.com/v1"),
	compatible("llama", "Llama API", "more", "https://api.llama.com/compat/v1"),
	compatible("kilo", "Kilo Gateway", "more", "https://api.kilo.ai/api/gateway"),
	compatible("llmgateway", "LLM Gateway", "more", "https://api.llmgateway.io/v1"),
	{ id: "ollama", name: "Ollama", category: "advanced", adapter: "ollama", defaultBaseUrl: DEFAULT_OLLAMA_BASE_URL, baseUrlEditable: true, authMethods: ["none"], modelDiscovery: "ollama" },
	compatible("openai-compatible", "Custom endpoint", "advanced", "", { baseUrlEditable: true, formatEditable: true, authMethods: ["api-key", "none"] }),
];

export const CATEGORY_ORDER: readonly ProviderCategory[] = ["popular", "china", "more", "advanced"];

export function providerById(id: string | undefined): ProviderDefinition | undefined {
	return PROVIDERS.find((provider) => provider.id === id);
}

/** Case-insensitive match on name or id; an empty query returns everything. */
export function searchProviders(query: string): ProviderDefinition[] {
	const needle = query.trim().toLowerCase();
	if (!needle) return [...PROVIDERS];
	return PROVIDERS.filter((provider) => provider.name.toLowerCase().includes(needle) || provider.id.includes(needle));
}

/**
 * The provider a stored connection belongs to. Connections written before the
 * catalogue carry no providerId; their adapter fields say which product they are.
 */
export function providerOf(connection: AIConnection): ProviderDefinition {
	const declared = providerById(connection.providerId);
	if (declared && adapterMatches(declared, connection)) return declared;
	switch (connection.type) {
		case "direct-api": return providerById(connection.config.provider)!;
		case "local": return providerById(connection.config.engine === "ollama" ? "ollama" : "openai-compatible")!;
	}
}

function adapterMatches(provider: ProviderDefinition, connection: AIConnection): boolean {
	if (connection.type === "local") return provider.adapter === (connection.config.engine === "ollama" ? "ollama" : "openai-compatible");
	if (provider.formatEditable) return true;
	return provider.adapter === connection.config.provider || (provider.endpoints ?? []).some((endpoint) => endpoint.adapter === connection.config.provider);
}

/** The declared endpoint a saved base URL is, if any. */
export function endpointOf(provider: ProviderDefinition, baseUrl: string): ProviderEndpoint | undefined {
	const trim = (value: string) => value.trim().replace(/\/+$/, "");
	return provider.endpoints?.find((endpoint) => trim(endpoint.baseUrl) === trim(baseUrl));
}

/** True when the writer names this connection's model ids: no model list is published at its address, or the address is their own. */
export function namesModels(provider: ProviderDefinition, connection: AIConnection): boolean {
	if (connection.type !== "direct-api") return false;
	if (provider.formatEditable || provider.modelDiscovery === "manual") return true;
	return endpointOf(provider, connection.config.baseUrl)?.adapter !== undefined;
}

/** A blank connection for a catalogue provider, ready for the setup form. */
export function newConnectionFor(provider: ProviderDefinition, id: string): AIConnection {
	if (provider.adapter === "ollama") {
		return { id, name: provider.name, providerId: provider.id, type: "local", enabled: true, config: { engine: "ollama", baseUrl: provider.defaultBaseUrl, apiKey: "" } };
	}
	const adapter: DirectAPIProvider = provider.endpoints?.[0].adapter ?? provider.adapter;
	return { id, name: provider.name, providerId: provider.id, type: "direct-api", enabled: true, config: { provider: adapter, apiKey: "", baseUrl: provider.defaultBaseUrl, modelIds: [] } };
}

export const requiresApiKey = (provider: ProviderDefinition) => provider.authMethods.includes("api-key") && !provider.authMethods.includes("none");
export const acceptsApiKey = (provider: ProviderDefinition) => provider.authMethods.includes("api-key");
