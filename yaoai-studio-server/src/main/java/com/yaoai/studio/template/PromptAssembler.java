package com.yaoai.studio.template;

import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

@Component
public class PromptAssembler {
  private static final Pattern PLACEHOLDER = Pattern.compile("\\{\\{\\s*([a-zA-Z0-9_\\-]+)\\s*}}");

  public String assemble(String promptTemplate, Map<String, Object> fields) {
    if (promptTemplate == null) {
      return "";
    }
    Map<String, Object> safeFields = fields == null ? Map.of() : fields;
    Matcher matcher = PLACEHOLDER.matcher(promptTemplate);
    StringBuffer buffer = new StringBuffer();
    while (matcher.find()) {
      String key = matcher.group(1);
      Object raw = safeFields.get(key);
      String value = raw == null ? "" : String.valueOf(raw).trim();
      matcher.appendReplacement(buffer, Matcher.quoteReplacement(value));
    }
    matcher.appendTail(buffer);
    return buffer.toString().replaceAll("\\n{3,}", "\n\n").trim();
  }
}
