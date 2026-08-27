/**
 * @name Client-side cross-site scripting
 * @description Writing user input directly to the DOM allows for a cross-site scripting vulnerability.
 * @kind path-problem
 * @problem.severity error
 * @security-severity 6.1
 * @precision high
 * @id client-side-xss
 * @tags security
 *       cwe-079
 *       cwe-116
 * @recommendations To guard against cross-site scripting, consider using contextual output encoding/escaping before writing user input to the page.
 */

import javascript
import semmle.javascript.security.dataflow.DomBasedXssQuery
import DataFlow::PathGraph

from DataFlow::Configuration cfg, DataFlow::PathNode source, DataFlow::PathNode sink
where cfg.hasFlowPath(source, sink)
select sink.getNode(), source, sink,
  sink.getNode().(Sink).getVulnerabilityKind() + " vulnerability due to $@.", source.getNode(),
  "user-provided value"
