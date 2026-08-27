/**
 * @name Cross-site scripting vulnerable plugin
 * @description A jQuery plugin that unintentionally constructs HTML from some of its options may be unsafe to use for clients.
 * @kind path-problem
 * @id xss-unsafe-plugin
 * @problem.severity warning
 * @security-severity 6.1
 * @tags security
 *       cwe-079
 *       cwe-116
 *       jquery
 * @recommendations Document all options that can lead to cross-site scripting attacks, and guard against unsafe inputs where dynamic HTML construction is not intended.
 */

import javascript
import DataFlow::PathGraph

class Configuration extends TaintTracking::Configuration {
  Configuration() { this = "test" }

  override predicate isSource(DataFlow::Node source) {
    exists(DataFlow::FunctionNode plugin |
      plugin = jquery().getAPropertyRead("fn").getAPropertySource() and
      source = plugin.getLastParameter()
    )
  }

  override predicate isSink(DataFlow::Node sink) { sink = jquery().getACall().getArgument(0) }
}

from Configuration cfg, DataFlow::PathNode source, DataFlow::PathNode sink
where cfg.hasFlowPath(source, sink)
select sink, source, sink, "Potential XSS vulnerability in plugin."
