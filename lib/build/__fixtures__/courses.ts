import type { BuildCourseFactsFieldsFragment } from '../graphql/doors.generated';

/** What the list of courses says of the first project's two courses, as the approved designs draw them. */
export const mcpServerCourseFacts: BuildCourseFactsFieldsFragment[] = [
  { slug: 'mcp', covers: 'Giving AI apps tools and data over MCP, from messages to publishing', lessons: 70 },
  { slug: 'llm-apis', covers: 'Calling a model, tools, streaming and cost', lessons: 69 },
];
