import { JsonFormatterMeta } from "../tools/json-formatter/meta.ts";
import { Base64EncoderDecoderMeta } from "../tools/base64-encoder-decoder/meta.ts";
import { UrlEncoderDecoderMeta } from "../tools/url-encoder-decoder/meta.ts";
import { CsvJsonConverterMeta } from "../tools/csv-json-converter/meta.ts";
import { QrCodeGeneratorMeta } from "../tools/qr-code-generator/meta.ts";
import { PasswordGeneratorMeta } from "../tools/password-generator/meta.ts";
import { UuidGeneratorMeta } from "../tools/uuid-generator/meta.ts";
import { Sha256HashMeta } from "../tools/sha256-hash/meta.ts";
import { JwtDecoderMeta } from "../tools/jwt-decoder/meta.ts";
import { TimestampConverterMeta } from "../tools/timestamp-converter/meta.ts";
import { RegexTesterMeta } from "../tools/regex-tester/meta.ts";

export const developerTools = [
  JsonFormatterMeta,
  Base64EncoderDecoderMeta,
  UrlEncoderDecoderMeta,
  CsvJsonConverterMeta,
  QrCodeGeneratorMeta,
  PasswordGeneratorMeta,
  UuidGeneratorMeta,
  Sha256HashMeta,
  JwtDecoderMeta,
  TimestampConverterMeta,
  RegexTesterMeta,
] as const;

export function getDeveloperTool(slug: string) {
  return developerTools.find((tool) => tool.slug === slug);
}
