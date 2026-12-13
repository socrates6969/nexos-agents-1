export interface BenchmarkTaskMetric {
  task_id: string;
  title: string;
  is_transfer_task?: boolean;
  traditional: {
    score: number;
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    inference_ms: number;
    output_preview: string;
  };
  neural_mesh_round1: {
    score: number;
    domain: string;
    routed_specialist: string;
    rust_coprocessor_used: boolean;
    hazards_detected: string[];
    sliced_tools: string[];
    mesh_overhead_ms: number;
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    inference_ms: number;
    total_with_mesh_ms: number;
    output_preview: string;
  };
  neural_mesh_round2_evolved: {
    score: number;
    cache_hit: boolean;
    self_healed: boolean;
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    inference_ms: number;
    output_preview: string;
  };
  deltas: {
    r1_prompt_token_savings_pct: number;
    r1_total_token_savings_pct: number;
    r1_speedup_x: number;
    r1_quality_delta: number;
    r2_total_token_savings_pct: number;
    r2_speedup_x: number;
    r2_quality_delta: number;
  };
}

export interface BenchmarkModelResult {
  model: string;
  params: string;
  quant: string;
  summary: {
    traditional_avg_score_pct: number;
    mesh_r1_avg_score_pct: number;
    mesh_r2_avg_score_pct: number;
    traditional_total_tokens: number;
    traditional_prompt_tokens: number;
    mesh_r1_total_tokens: number;
    mesh_r1_prompt_tokens: number;
    mesh_r2_total_tokens: number;
    r1_prompt_token_reduction_pct: number;
    r1_total_token_reduction_pct: number;
    r2_total_token_reduction_pct: number;
    traditional_total_ms: number;
    mesh_r1_total_ms: number;
    mesh_r2_total_ms: number;
    r1_speedup_x: number;
    r2_speedup_x: number;
    cache_hits_r2: number;
    self_heals_r2: number;
  };
  tasks: BenchmarkTaskMetric[];
}

export interface BenchmarkDataset {
  benchmark_timestamp: string;
  hardware: string;
  substrate_benchmarks: {
    zero_copy_bus_p50_us: number;
    zero_copy_bus_p99_us: number;
    mesh_routing_and_harness_p50_ms: number;
    rust_coprocessor_active: boolean;
  };
  models: BenchmarkModelResult[];
}

// Automatically populated from live Ollama + Rust neural-mesh.exe runs
import rawBenchmarkJson from "./benchmark_results_all_models.json";

export const BENCHMARK_DATA = rawBenchmarkJson as unknown as BenchmarkDataset;
