/**
 * @name DOM text reinterpreted as HTML
 * @description Reinterpreting text from the DOM as HTML can lead to a cross-site scripting vulnerability.
 * @kind path-problem
 * @problem.severity warning
 * @security-severity 6.1
 * @precision high
 * @id xss-through-dom
 * @tags security
 *       cwe-079
 *       cwe-116
 * @recommendations Avoid sending untrusted data into HTML rendering methods.
 */

import javascript
import semmle.javascript.security.dataflow.XssThroughDomQuery
import DataFlow::PathGraph

from Configuration cfg, DataFlow::PathNode source, DataFlow::PathNode sink
where cfg.hasFlowPath(source, sink)
select sink.getNode(), source, sink,
  "$@ is reinterpreted as HTML without escaping meta-characters.", source.getNode(), "DOM text"
