/**
 * @name Reflected cross-site scripting
 * @description Writing user input directly to an HTTP response allows for a cross-site scripting vulnerability.
 * @kind path-problem
 * @problem.severity error
 * @security-severity 6.1
 * @precision high
 * @id reflected-xss
 * @tags security
 *       cwe-079
 *       cwe-116
 * @recommendations Filtering of untrusted data typically involves converting special characters to their HTML entity encoded counterparts. These special characters include: \`&\` * \`<\` * \`>\` * \`'\` * \`'\` * \`/\`
 */

import javascript
import semmle.javascript.security.dataflow.ReflectedXssQuery
import DataFlow::PathGraph

from Configuration cfg, DataFlow::PathNode source, DataFlow::PathNode sink
where cfg.hasFlowPath(source, sink)
select sink.getNode(), source, sink, "Cross-site scripting vulnerability due to a $@.",
  source.getNode(), "user-provided value"
