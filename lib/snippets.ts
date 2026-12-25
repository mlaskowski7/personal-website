import type { Language } from "./files";

export interface SnippetLanguage {
  language: Language;
  fileName: string;
  icon: string;
  snippets: string[];
}

export const snippetLanguages: SnippetLanguage[] = [
  {
    language: "Go",
    fileName: "typing_test.go",
    icon: "go",
    snippets: [
      `func handler(ctx context.Context, event events.SQSEvent) error {
    for _, record := range event.Records {
        if err := process(ctx, record.Body); err != nil {
            return fmt.Errorf("process message: %w", err)
        }
    }
    return nil
}`,
      `func worker(jobs <-chan Job, results chan<- Result) {
    for job := range jobs {
        results <- job.Run()
    }
}`,
      `func TestAdd(t *testing.T) {
    got := Add(2, 3)
    if got != 5 {
        t.Errorf("got %d, want 5", got)
    }
}`,
    ],
  },
  {
    language: "Python",
    fileName: "typing_test.py",
    icon: "python",
    snippets: [
      `@app.get("/events/{event_id}")
async def read_event(event_id: int, db: Session):
    event = await db.get(Event, event_id)
    if event is None:
        raise HTTPException(status_code=404)
    return event`,
      `def chunked(items, size):
    for start in range(0, len(items), size):
        yield items[start:start + size]`,
      `with open("metrics.json") as file:
    metrics = json.load(file)

slowest = max(metrics, key=lambda m: m["latency"])
print(slowest["service"])`,
    ],
  },
  {
    language: "TypeScript",
    fileName: "typing.test.ts",
    icon: "typescript",
    snippets: [
      `const groupBy = <T>(items: T[], key: (item: T) => string) =>
  items.reduce<Record<string, T[]>>((groups, item) => {
    (groups[key(item)] ??= []).push(item);
    return groups;
  }, {});`,
      `export function useDebounce<T>(value: T, delay: number) {
  const [current, setCurrent] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setCurrent(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return current;
}`,
      `const response = await fetch("/api/matches");
if (!response.ok) {
  throw new Error("Could not load matches");
}
const matches = await response.json();`,
    ],
  },
  {
    language: "C#",
    fileName: "TypingTest.cs",
    icon: "csharp",
    snippets: [
      `public async Task<Order> Handle(GetOrder query)
{
    var order = await _orders.FindAsync(query.Id);
    return order ?? throw new NotFoundException();
}`,
      `var totals = orders
    .Where(order => order.IsPaid)
    .GroupBy(order => order.CustomerId)
    .Select(group => group.Sum(order => order.Total))
    .ToList();`,
      `[Fact]
public void Adds_Item_To_Cart()
{
    var cart = new Cart();
    cart.Add("keyboard");
    Assert.Single(cart.Items);
}`,
    ],
  },
  {
    language: "Java",
    fileName: "TypingTest.java",
    icon: "java",
    snippets: [
      `@GetMapping("/products/{id}")
public Product findOne(@PathVariable long id) {
    return repository.findById(id)
        .orElseThrow(ProductNotFoundException::new);
}`,
      `List<String> names = users.stream()
    .filter(User::isActive)
    .map(User::getName)
    .sorted()
    .toList();`,
      `public record Point(int x, int y) {
    double distanceTo(Point other) {
        return Math.hypot(x - other.x, y - other.y);
    }
}`,
    ],
  },
  {
    language: "Rust",
    fileName: "typing_test.rs",
    icon: "rust",
    snippets: [
      `fn read_config(path: &str) -> Result<Config, Error> {
    let text = fs::read_to_string(path)?;
    let config = toml::from_str(&text)?;
    Ok(config)
}`,
      `match socket.recv().await {
    Some(message) => room.broadcast(message),
    None => room.leave(player),
}`,
      `let longest = words
    .iter()
    .filter(|word| word.is_ascii())
    .max_by_key(|word| word.len());`,
    ],
  },
  {
    language: "Terraform",
    fileName: "typing_test.tf",
    icon: "terraform",
    snippets: [
      `resource "aws_sqs_queue" "matches" {
  name                       = "matches"
  visibility_timeout_seconds = 60
}`,
      `resource "aws_lambda_function" "matcher" {
  function_name = "matcher"
  runtime       = "provided.al2023"
  handler       = "bootstrap"
  role          = aws_iam_role.matcher.arn
}`,
      `variable "region" {
  type    = string
  default = "eu-central-1"
}`,
    ],
  },
];
