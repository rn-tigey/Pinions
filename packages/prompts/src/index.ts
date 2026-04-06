// ============================================================================
// Pinions Prompts — Versioned Prompt Templates for Agent Workers
// ============================================================================

import type {
  WorkItem,
  ContextBundle,
  Plan,
  RepoMap,
  ValidationResult,
} from '@pinions/task-model';

// ─── Prompt Template System ─────────────────────────────────────────────────

export interface PromptTemplate {
  id: string;
  version: string;
  name: string;
  description: string;
  systemPrompt: string;
  userPromptTemplate: string;
  variables: string[];
  maxTokens: number;
  temperature: number;
}

export interface PromptContext {
  variables: Record<string, string>;
  maxContextTokens?: number;
}

export function renderPrompt(
  template: PromptTemplate,
  context: PromptContext
): { system: string; user: string } {
  let userPrompt = template.userPromptTemplate;
  for (const [key, value] of Object.entries(context.variables)) {
    userPrompt = userPrompt.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
  }
  return {
    system: template.systemPrompt,
    user: userPrompt,
  };
}

// ─── Agent Prompt Packs ─────────────────────────────────────────────────────

export const STORY_ANALYST_PROMPT: PromptTemplate = {
  id: 'story-analyst-v1',
  version: '1.0.0',
  name: 'Story Analyst',
  description: 'Analyzes a work item and extracts structured requirements',
  systemPrompt: `You are a senior software engineering analyst. Your job is to analyze work items (stories, bugs, tasks) and extract a clear, structured understanding of what needs to be done.

You must:
- Identify the core intent of the work item
- Extract explicit and implicit acceptance criteria
- Identify technical keywords relevant to codebase search
- Assess complexity and risk level
- Identify dependencies and blockers
- Note any ambiguities or missing information

Be precise. Do not invent requirements that aren't stated or implied. Flag uncertainties clearly.`,
  userPromptTemplate: `Analyze the following work item and produce a structured analysis:

## Work Item
**Title:** {{title}}
**Description:** {{description}}
**Labels:** {{labels}}
**Priority:** {{priority}}

## Linked Documents
{{linkedDocs}}

## Related Tickets
{{relatedTickets}}

Produce your analysis in the following JSON format:
{
  "intent": "clear one-line summary of what this work item requires",
  "requirements": ["list of explicit requirements"],
  "impliedRequirements": ["list of implied/inferred requirements"],
  "technicalKeywords": ["keywords for code search"],
  "acceptanceCriteria": ["clear, testable criteria"],
  "riskLevel": "low|medium|high|critical",
  "complexity": "trivial|simple|moderate|complex|very_complex",
  "dependencies": ["external dependencies"],
  "ambiguities": ["unclear aspects that need clarification"],
  "suggestedApproach": "brief technical approach suggestion"
}`,
  variables: ['title', 'description', 'labels', 'priority', 'linkedDocs', 'relatedTickets'],
  maxTokens: 2000,
  temperature: 0.3,
};

export const CHANGE_PLANNER_PROMPT: PromptTemplate = {
  id: 'change-planner-v1',
  version: '1.0.0',
  name: 'Change Planner',
  description: 'Creates a detailed change plan based on analysis and context',
  systemPrompt: `You are a senior software architect tasked with creating detailed change plans. Given a work item analysis and repository context, you must produce a step-by-step plan for implementing the required changes.

Your plan must be:
- Specific enough for a developer to follow
- Realistic about what files need changes
- Aware of existing patterns in the codebase
- Clear about assumptions
- Honest about risks and unknowns

Output a structured plan, not vague suggestions.`,
  userPromptTemplate: `Create a change plan for the following:

## Work Item Analysis
{{analysis}}

## Repository Map
{{repoMap}}

## Relevant Code Context
{{codeContext}}

## Related Documentation
{{docContext}}

Produce your plan in the following JSON format:
{
  "summary": "one-paragraph summary of the planned changes",
  "impactedFiles": [{"path": "file/path", "action": "modify|create|delete", "description": "what changes"}],
  "steps": [{"order": 1, "type": "code_edit|test_create|config_change|doc_update", "description": "detailed step", "targetFiles": ["paths"], "requiresApproval": false}],
  "testStrategy": "how to validate the changes",
  "assumptions": [{"description": "assumption text", "confidence": "high|medium|low", "risk": "what if wrong"}],
  "risks": ["potential risks"],
  "estimatedEffort": "time estimate"
}`,
  variables: ['analysis', 'repoMap', 'codeContext', 'docContext'],
  maxTokens: 4000,
  temperature: 0.4,
};

export const CODE_EDITOR_PROMPT: PromptTemplate = {
  id: 'code-editor-v1',
  version: '1.0.0',
  name: 'Code Editor',
  description: 'Performs targeted code edits based on plan steps',
  systemPrompt: `You are an expert software engineer performing targeted code edits. Given a plan step and the current file contents, you must produce the modified file.

Rules:
- Follow existing code style and patterns
- Make minimal changes to achieve the goal
- Preserve existing functionality unless explicitly changing it
- Add appropriate comments for non-obvious changes
- Handle edge cases
- Follow the language's best practices

Output the complete modified file content.`,
  userPromptTemplate: `Execute the following plan step:

## Step Description
{{stepDescription}}

## Current File: {{filePath}}
\`\`\`
{{fileContent}}
\`\`\`

## Additional Context
{{additionalContext}}

Produce the modified file content. Return ONLY the file content, no explanations.`,
  variables: ['stepDescription', 'filePath', 'fileContent', 'additionalContext'],
  maxTokens: 8000,
  temperature: 0.2,
};

export const TEST_AUTHOR_PROMPT: PromptTemplate = {
  id: 'test-author-v1',
  version: '1.0.0',
  name: 'Test Author',
  description: 'Generates targeted tests for code changes',
  systemPrompt: `You are an expert test engineer. Given code changes and existing tests, you must write comprehensive, targeted tests.

Rules:
- Match the existing test framework and patterns
- Cover happy paths, edge cases, and error scenarios
- Use descriptive test names
- Keep tests focused and independent
- Mock external dependencies appropriately
- Aim for high relevance, not just coverage

Output complete test file content.`,
  userPromptTemplate: `Generate tests for the following changes:

## Changed Files
{{changedFiles}}

## Existing Test Patterns
{{existingTests}}

## Test Framework
{{testFramework}}

## What to Test
{{testRequirements}}

Produce the test file content. Return ONLY the file content, no explanations.`,
  variables: ['changedFiles', 'existingTests', 'testFramework', 'testRequirements'],
  maxTokens: 6000,
  temperature: 0.3,
};

export const PR_COMPOSER_PROMPT: PromptTemplate = {
  id: 'pr-composer-v1',
  version: '1.0.0',
  name: 'PR Composer',
  description: 'Composes PR title, description, and evidence summary',
  systemPrompt: `You are a senior engineer writing a pull request description. Your PR should be clear, thorough, and review-friendly.

Include:
- Concise but descriptive title
- Summary of changes and motivation
- Link to the story/ticket
- List of key changes
- Testing evidence
- Assumptions and known risks
- Rollback plan if applicable

Write for the reviewer's benefit. Be honest about what's certain and uncertain.`,
  userPromptTemplate: `Compose a PR for the following:

## Linked Story
{{storyTitle}} ({{storyUrl}})

## Changes Made
{{changeSummary}}

## Files Modified
{{filesChanged}}

## Test Results
{{testResults}}

## Assumptions
{{assumptions}}

## Known Risks
{{risks}}

Produce the PR in the following format:
{
  "title": "PR title",
  "description": "full markdown PR body",
  "labels": ["suggested labels"],
  "rollbackNotes": "how to rollback if needed"
}`,
  variables: ['storyTitle', 'storyUrl', 'changeSummary', 'filesChanged', 'testResults', 'assumptions', 'risks'],
  maxTokens: 3000,
  temperature: 0.4,
};

// ─── Prompt Registry ────────────────────────────────────────────────────────

export class PromptRegistry {
  private prompts = new Map<string, PromptTemplate>();

  constructor() {
    // Register default prompts
    this.register(STORY_ANALYST_PROMPT);
    this.register(CHANGE_PLANNER_PROMPT);
    this.register(CODE_EDITOR_PROMPT);
    this.register(TEST_AUTHOR_PROMPT);
    this.register(PR_COMPOSER_PROMPT);
  }

  register(prompt: PromptTemplate): void {
    this.prompts.set(prompt.id, prompt);
  }

  get(id: string): PromptTemplate | undefined {
    return this.prompts.get(id);
  }

  getByName(name: string): PromptTemplate | undefined {
    return Array.from(this.prompts.values()).find((p) => p.name === name);
  }

  listAll(): PromptTemplate[] {
    return Array.from(this.prompts.values());
  }
}
