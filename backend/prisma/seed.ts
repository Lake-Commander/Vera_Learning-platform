import { createHash } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { ItemType, type Prisma } from "../generated/prisma/client";

type OptionKey = "A" | "B" | "C" | "D";
type FourOptions = [string, string, string, string];

type SeedQuestion = {
  prompt: string;
  options: FourOptions;
  correctOption: OptionKey;
  hint: string;
  summary: string;
  optionExplanations: FourOptions;
  difficulty: number;
  estimatedSeconds: number;
};

type SeedTopic = {
  name: string;
  slug: string;
  questions: SeedQuestion[];
};

type SeedSubject = {
  name: string;
  slug: string;
  topics: SeedTopic[];
};

type SeedTrack = {
  name: string;
  slug: string;
  description: string;
  subjects: SeedSubject[];
};

function question(
  prompt: string,
  options: FourOptions,
  correctOption: OptionKey,
  hint: string,
  summary: string,
  optionExplanations: FourOptions,
  difficulty = 2,
  estimatedSeconds = 45
): SeedQuestion {
  return {
    prompt,
    options,
    correctOption,
    hint,
    summary,
    optionExplanations,
    difficulty,
    estimatedSeconds,
  };
}

const seedTracks: SeedTrack[] = [
  {
    name: "JAMB",
    slug: "jamb",
    description: "Core practice for the Joint Admissions and Matriculation Board examination.",
    subjects: [
      {
        name: "Mathematics",
        slug: "mathematics",
        topics: [
          {
            name: "Algebra and Equations",
            slug: "algebra-and-equations",
            questions: [
              question(
                "Solve 3x + 5 = 20.",
                ["2", "5", "6", "15"],
                "B",
                "Undo addition before dividing by the coefficient of x.",
                "Subtract 5 from both sides to get 3x = 15, then divide by 3. Therefore, x = 5.",
                [
                  "Substituting 2 gives 11, not 20.",
                  "Subtracting 5 gives 15, and 15 divided by 3 is 5.",
                  "The value 6 would make the left side 23.",
                  "15 is the value of 3x after rearranging, not the value of x.",
                ]
              ),
              question(
                "Simplify (2a²b)(3ab³).",
                ["5a³b⁴", "6a²b³", "6a³b⁴", "6a³b³"],
                "C",
                "Multiply the coefficients and add exponents of matching bases.",
                "The coefficients multiply to 6; a has exponent 2 + 1 and b has exponent 1 + 3.",
                [
                  "Coefficients multiply, they do not add; 2 × 3 = 6.",
                  "The exponents of a and b must be added when multiplying like bases.",
                  "This correctly combines 2 × 3, a² × a, and b × b³.",
                  "The exponent of b is 1 + 3 = 4, not 3.",
                ]
              ),
              question(
                "Find the roots of x² − 5x + 6 = 0.",
                ["1 and 6", "−2 and −3", "2 only", "2 and 3"],
                "D",
                "Find two numbers whose product is 6 and whose sum is 5.",
                "Factor the quadratic as (x − 2)(x − 3) = 0, so x = 2 or x = 3.",
                [
                  "The pair 1 and 6 has product 6 but sum 7.",
                  "The negative roots would produce a positive x coefficient.",
                  "Both factors can equal zero, so there are two roots.",
                  "The pair has product 6 and sum 5, giving the required factorisation.",
                ]
              ),
              question(
                "If 2x + y = 11 and x − y = 1, find x.",
                ["3", "4", "5", "6"],
                "B",
                "Add the equations to eliminate y.",
                "Adding gives 3x = 12, so x = 4. Substitution then gives y = 3.",
                [
                  "x = 3 would make x − y = 1 require y = 2, but then 2x + y = 8.",
                  "Adding the equations gives 3x = 12, hence x = 4.",
                  "x = 5 does not satisfy both equations for the same y.",
                  "x = 6 would require y = −1 from the first equation and y = 5 from the second.",
                ],
                3
              ),
              question(
                "What is the value of x if 2ˣ = 32?",
                ["4", "5", "6", "16"],
                "B",
                "Write 32 as a power of 2.",
                "Since 32 = 2⁵, equality of powers with the same base gives x = 5.",
                [
                  "2⁴ is 16, not 32.",
                  "2⁵ equals 32, so the exponents are equal.",
                  "2⁶ is 64.",
                  "The exponent is not the value of 32; 2¹⁶ is much larger.",
                ]
              ),
            ],
          },
          {
            name: "Geometry and Mensuration",
            slug: "geometry-and-mensuration",
            questions: [
              question(
                "Find the area of a triangle with base 12 cm and perpendicular height 7 cm.",
                ["19 cm²", "42 cm²", "84 cm²", "49 cm²"],
                "B",
                "Use one-half times base times perpendicular height.",
                "The area is ½ × 12 × 7 = 42 cm².",
                [
                  "Adding the dimensions does not calculate area.",
                  "Half of 12 × 7 is 42 cm².",
                  "84 cm² omits the factor of one-half.",
                  "49 cm² is the square of the height, not the triangle's area.",
                ]
              ),
              question(
                "A circle has radius 7 cm. Find its circumference using π = 22/7.",
                ["22 cm", "44 cm", "154 cm", "308 cm"],
                "B",
                "Circumference is 2πr.",
                "2 × 22/7 × 7 = 44 cm.",
                [
                  "22 cm is πr, only half the circumference.",
                  "The radius cancels the denominator in π, giving 44 cm.",
                  "154 is the area πr², not the circumference.",
                  "This doubles the correct circumference.",
                ]
              ),
              question(
                "The angles of a triangle are x, 2x, and 3x. Find the smallest angle.",
                ["20°", "30°", "60°", "90°"],
                "B",
                "The interior angles of a triangle sum to 180°.",
                "x + 2x + 3x = 180°, so x = 30°. This is the smallest angle.",
                [
                  "The total would be 120°, not 180°.",
                  "The smallest angle is x = 180° ÷ 6 = 30°.",
                  "60° is 2x, the middle angle.",
                  "90° is not one of x, 2x, or 3x when x = 30°.",
                ]
              ),
              question(
                "Find the volume of a cuboid measuring 4 cm by 3 cm by 5 cm.",
                ["12 cm³", "47 cm³", "60 cm³", "120 cm³"],
                "C",
                "Multiply the length, width, and height.",
                "The volume is 4 × 3 × 5 = 60 cm³.",
                [
                  "12 is the product of only two dimensions.",
                  "Adding the dimensions gives 12, not the volume.",
                  "Multiplying all three dimensions gives 60 cm³.",
                  "This doubles the product of the dimensions.",
                ]
              ),
              question(
                "An exterior angle of a triangle is 125°. One opposite interior angle is 55°. Find the other opposite interior angle.",
                ["55°", "60°", "70°", "125°"],
                "C",
                "An exterior angle equals the sum of the two opposite interior angles.",
                "The missing angle is 125° − 55° = 70°.",
                [
                  "55° is the already-given opposite interior angle.",
                  "60° would make the two opposite angles sum to 115°.",
                  "The two remote interior angles must total 125°, leaving 70°.",
                  "125° is the exterior angle, not the missing interior angle.",
                ],
                3
              ),
            ],
          },
        ],
      },
      {
        name: "Use of English",
        slug: "use-of-english",
        topics: [
          {
            name: "Grammar and Sentence Structure",
            slug: "grammar-and-sentence-structure",
            questions: [
              question(
                "Neither the teacher nor the students ___ aware of the change.",
                ["was", "were", "is", "has been"],
                "B",
                "With neither...nor, the verb agrees with the nearer subject.",
                "The nearer subject is plural: students. The correct verb is were.",
                [
                  "The nearer subject is plural, so singular was does not agree.",
                  "Were agrees with the nearer plural subject, students.",
                  "Is is singular and also uses the wrong tense here.",
                  "Has been is singular and does not agree with students.",
                ]
              ),
              question(
                "If Ada ___ earlier, she would have caught the bus.",
                ["left", "has left", "had left", "would leave"],
                "C",
                "This is a third conditional: if + past perfect, would have + past participle.",
                "The unreal past condition takes had left; the result is would have caught.",
                [
                  "Simple past alone does not form the standard third conditional.",
                  "Present perfect does not match the unreal past result clause.",
                  "Had left is the past perfect form needed for the condition.",
                  "Would leave does not fit after if in this third conditional.",
                ]
              ),
              question(
                "No sooner had the match started ___ it began to rain.",
                ["when", "then", "than", "while"],
                "C",
                "The fixed correlative expression is “no sooner...than.”",
                "No sooner is paired with than to show that one event followed immediately after another.",
                [
                  "When is not the standard partner for no sooner in this construction.",
                  "Then does not complete the fixed expression.",
                  "Than is the correct correlative word after no sooner.",
                  "While suggests simultaneous action, not the intended sequence.",
                ]
              ),
              question(
                "Choose the correct passive form of “The committee approved the proposal.”",
                [
                  "The proposal approved the committee.",
                  "The proposal was approved by the committee.",
                  "The committee was approved by the proposal.",
                  "The proposal has approve by the committee.",
                ],
                "B",
                "Make the object the subject and use the past form of “be” plus the past participle.",
                "The proposal becomes the subject; was approved is the correct past passive form.",
                [
                  "This reverses the original meaning and remains active.",
                  "This correctly forms the past passive and preserves the agent.",
                  "This reverses the roles of the proposal and committee.",
                  "Approved must be the past participle; has approve is ungrammatical.",
                ]
              ),
              question(
                "Each of the players ___ a numbered jersey.",
                ["have", "are having", "has", "were having"],
                "C",
                "Each is grammatically singular even when followed by a plural noun.",
                "Each takes a singular verb, so has is correct.",
                [
                  "Have is plural and does not agree with each.",
                  "Are having is plural and unnatural for this possession statement.",
                  "Has is the singular verb agreeing with each.",
                  "Were having is plural and uses an unsuitable tense.",
                ]
              ),
            ],
          },
          {
            name: "Vocabulary and Comprehension",
            slug: "vocabulary-and-comprehension",
            questions: [
              question(
                "Choose the word nearest in meaning to “diligent.”",
                ["careless", "industrious", "impatient", "uncertain"],
                "B",
                "A diligent person works carefully and persistently.",
                "Industrious describes someone who works hard and steadily.",
                [
                  "Careless is nearly the opposite of diligent.",
                  "Industrious is closest in meaning to diligent.",
                  "Impatient describes a person's tolerance for delay.",
                  "Uncertain describes doubt, not steady effort.",
                ]
              ),
              question(
                "Choose the word opposite in meaning to “scarce.”",
                ["rare", "limited", "abundant", "costly"],
                "C",
                "Scarce means available in a small quantity.",
                "Abundant means plentiful, the opposite of scarce.",
                [
                  "Rare also suggests scarcity.",
                  "Limited is similar to scarce.",
                  "Abundant means available in large quantities.",
                  "Costly refers to price, not availability.",
                ]
              ),
              question(
                "In “The new students were nervous, so the host told a joke to break the ice,” what does “break the ice” mean?",
                [
                  "damage a frozen surface",
                  "make people feel more comfortable",
                  "end the meeting immediately",
                  "criticise the new students",
                ],
                "B",
                "Read the idiom in context: the students are nervous before social interaction.",
                "To break the ice is to ease initial awkwardness and help people begin interacting.",
                [
                  "The phrase is figurative here, not about literal ice.",
                  "The joke helps reduce tension and makes the group comfortable.",
                  "Nothing in the sentence suggests ending the meeting.",
                  "The host tells a joke to welcome them, not criticise them.",
                ]
              ),
              question(
                "In “The medicine alleviated her pain,” the word “alleviated” means",
                ["increased", "described", "reduced", "ignored"],
                "C",
                "Think about the effect a helpful medicine is likely to have on pain.",
                "Alleviated means made less severe or reduced.",
                [
                  "Increased is the opposite of the intended meaning.",
                  "Described does not mean making pain less severe.",
                  "Reduced is the closest meaning of alleviated.",
                  "Ignored means paid no attention to, not relieved.",
                ]
              ),
              question(
                "Choose the word that best completes the sentence: “The principal ___ the students for their excellent conduct.”",
                ["commended", "accused", "interrupted", "forbade"],
                "A",
                "The sentence describes praise for good behaviour.",
                "Commended means praised, which fits the students' excellent conduct.",
                [
                  "Commended means praised and fits the positive context.",
                  "Accused suggests blame, which conflicts with excellent conduct.",
                  "Interrupted means stopped someone while speaking or acting.",
                  "Forbade means prohibited and does not express praise.",
                ]
              ),
            ],
          },
        ],
      },
    ],
  },
  {
    name: "AWS Cloud",
    slug: "aws-cloud",
    description: "Foundational cloud concepts and core AWS services practice.",
    subjects: [
      {
        name: "Cloud Foundations",
        slug: "cloud-foundations",
        topics: [
          {
            name: "Cloud Concepts and Shared Responsibility",
            slug: "cloud-concepts-shared-responsibility",
            questions: [
              question(
                "Under the AWS shared responsibility model, who patches the guest operating system on an Amazon EC2 instance?",
                ["AWS", "The customer", "The internet service provider", "AWS and the customer always share the same patch task"],
                "B",
                "EC2 is infrastructure as a service; consider who controls the virtual machine's operating system.",
                "AWS secures the underlying cloud infrastructure. The customer manages the guest OS on an EC2 instance.",
                [
                  "AWS manages the physical infrastructure, not the customer's EC2 guest OS.",
                  "The customer is responsible for configuring and patching the guest OS on EC2.",
                  "An internet provider does not administer the EC2 operating system.",
                  "Responsibility depends on the layer; the guest OS is the customer's responsibility for EC2.",
                ],
                3
              ),
              question(
                "Which task is AWS responsible for under the shared responsibility model?",
                [
                  "choosing the customer's IAM password policy",
                  "classifying the customer's stored business data",
                  "securing the physical data centers",
                  "reviewing the customer's application source code",
                ],
                "C",
                "Separate security “of” the cloud from security “in” the cloud.",
                "AWS is responsible for the security of the cloud, including facilities and physical infrastructure.",
                [
                  "The customer configures identity and password policies.",
                  "The customer classifies and protects its own data.",
                  "AWS controls and secures its physical data centers.",
                  "The customer is responsible for its application code.",
                ]
              ),
              question(
                "A workload must add resources during busy periods and release them when demand falls. Which cloud benefit does this describe?",
                ["elasticity", "data sovereignty", "fixed capacity", "manual procurement"],
                "A",
                "Look for the ability to adjust capacity as demand changes.",
                "Elasticity lets a workload scale resources up or down to match current demand.",
                [
                  "Elasticity is the ability to adjust capacity with demand.",
                  "Data sovereignty concerns where data is stored and governed.",
                  "Fixed capacity does not adapt to changing demand.",
                  "Manual procurement is slower and is not an on-demand cloud benefit.",
                ]
              ),
              question(
                "Which pricing approach is commonly associated with AWS cloud services?",
                [
                  "pay only for the resources used, subject to service pricing",
                  "pay one fixed lifetime fee for every service",
                  "purchase all hardware before using any service",
                  "pay only when a support ticket is opened",
                ],
                "A",
                "Think about metered, consumption-based pricing.",
                "Many AWS services use pay-as-you-go pricing, so charges depend on measured usage and the service's pricing terms.",
                [
                  "Consumption-based pricing is common, although exact terms vary by service.",
                  "AWS services do not generally use one universal lifetime fee.",
                  "Customers usually do not need to buy the underlying AWS hardware.",
                  "Service charges are not limited to support tickets.",
                ]
              ),
              question(
                "For Amazon RDS, which responsibility generally remains with the customer?",
                [
                  "maintaining the physical database servers",
                  "managing the data and database access permissions",
                  "replacing failed disks in the AWS data center",
                  "maintaining the power and cooling systems",
                ],
                "B",
                "RDS manages much of the underlying infrastructure, but customers still govern their data and access.",
                "Customers remain responsible for their data, database configuration, and access controls.",
                [
                  "AWS maintains the physical infrastructure supporting RDS.",
                  "The customer controls database data and who may access it.",
                  "AWS handles physical hardware replacement in its facilities.",
                  "AWS operates data-center power and cooling.",
                ],
                3
              ),
            ],
          },
          {
            name: "AWS Global Infrastructure",
            slug: "aws-global-infrastructure",
            questions: [
              question(
                "What is an AWS Region?",
                [
                  "a geographic area containing multiple isolated Availability Zones",
                  "a single server rack in one data center",
                  "a customer-created subnet",
                  "a global content-delivery cache",
                ],
                "A",
                "A Region is a geographic location that contains multiple Availability Zones.",
                "An AWS Region is a separate geographic area made up of multiple Availability Zones.",
                [
                  "This describes a Region and its relationship to Availability Zones.",
                  "A rack is a small physical component, not a Region.",
                  "A subnet is a logical network range created within a VPC.",
                  "A content-delivery cache is associated with edge locations and CloudFront.",
                ]
              ),
              question(
                "What is an Availability Zone?",
                [
                  "a distinct location within a Region designed for fault isolation",
                  "a billing group spanning all AWS Regions",
                  "a DNS record",
                  "a type of IAM policy",
                ],
                "A",
                "Availability Zones help deploy resources across separate failure domains within one Region.",
                "An Availability Zone is an isolated location within a Region, designed to limit correlated failures.",
                [
                  "This accurately describes an Availability Zone.",
                  "It is not a billing construct.",
                  "A DNS record maps names to network destinations.",
                  "IAM policies define permissions, not infrastructure locations.",
                ]
              ),
              question(
                "Which AWS service uses edge locations to cache content closer to viewers?",
                ["Amazon RDS", "Amazon CloudFront", "AWS IAM", "Amazon EBS"],
                "B",
                "Look for AWS's content delivery network.",
                "CloudFront is AWS's content delivery network and uses edge locations to serve cached content.",
                [
                  "RDS is a managed relational database service.",
                  "CloudFront delivers content from edge locations.",
                  "IAM manages identities and permissions.",
                  "EBS provides block storage for EC2 instances.",
                ]
              ),
              question(
                "A team wants higher availability for an application in one Region. Which design is most appropriate?",
                [
                  "run every component in one Availability Zone",
                  "deploy redundant components across multiple Availability Zones",
                  "store all files on one EC2 instance",
                  "use one edge location as the database",
                ],
                "B",
                "Availability Zones are separate fault-isolated locations within a Region.",
                "Using multiple Availability Zones reduces the chance that one zone-level failure takes down the whole application.",
                [
                  "A single zone remains a single point of failure.",
                  "Redundant deployment across zones improves resilience within the Region.",
                  "A single instance can fail and is not a multi-zone design.",
                  "An edge location is not a managed database.",
                ],
                3
              ),
              question(
                "A company must keep workloads in a particular geographic area for latency and data-residency needs. What should it choose first?",
                ["an AWS Region that meets those requirements", "an IAM user", "an S3 object key", "a security group rule"],
                "A",
                "Region selection determines the geographic area where regional resources are deployed.",
                "Selecting a suitable Region is the first step for geographic latency and data-residency requirements.",
                [
                  "The Region determines the geographic placement of regional resources.",
                  "An IAM user is an identity, not a geographic deployment choice.",
                  "An object key names data inside a bucket.",
                  "A security group rule controls network traffic, not resource geography.",
                ]
              ),
            ],
          },
        ],
      },
      {
        name: "AWS Services and Operations",
        slug: "aws-services-and-operations",
        topics: [
          {
            name: "Compute and Storage",
            slug: "compute-and-storage",
            questions: [
              question(
                "Which AWS service provides resizable virtual servers in the cloud?",
                ["Amazon EC2", "Amazon S3", "Amazon Route 53", "AWS IAM"],
                "A",
                "Choose the service used to launch and manage virtual machine instances.",
                "Amazon EC2 provides resizable compute capacity as virtual server instances.",
                [
                  "EC2 provides virtual servers and compute capacity.",
                  "S3 is object storage.",
                  "Route 53 is a DNS and domain-routing service.",
                  "IAM manages access identities and permissions.",
                ]
              ),
              question(
                "Which service is designed for scalable object storage?",
                ["Amazon EBS", "Amazon S3", "Amazon EC2", "AWS Lambda"],
                "B",
                "Object storage stores data as objects in buckets.",
                "Amazon S3 is AWS's object storage service, organized into buckets and objects.",
                [
                  "EBS is block storage for EC2.",
                  "S3 is scalable object storage.",
                  "EC2 provides compute instances.",
                  "Lambda runs code in response to events.",
                ]
              ),
              question(
                "An EC2 instance needs persistent block storage attached as a disk volume. Which service is designed for this?",
                ["Amazon S3", "Amazon EBS", "Amazon CloudFront", "Amazon SQS"],
                "B",
                "Choose the block-storage service commonly attached to EC2 instances.",
                "Amazon EBS provides block storage volumes for use with EC2 instances.",
                [
                  "S3 stores objects, not an attached block device.",
                  "EBS provides persistent block volumes for EC2.",
                  "CloudFront is a content delivery network.",
                  "SQS is a message queue.",
                ]
              ),
              question(
                "Which service runs code in response to events without requiring the customer to manage servers?",
                ["Amazon EC2", "AWS Lambda", "Amazon EBS", "Amazon VPC"],
                "B",
                "Look for AWS's event-driven serverless compute service.",
                "AWS Lambda runs functions in response to events while AWS manages the underlying server infrastructure.",
                [
                  "With EC2, customers manage the guest operating system and instance configuration.",
                  "Lambda is event-driven serverless compute.",
                  "EBS is block storage.",
                  "A VPC is a logically isolated network.",
                ]
              ),
              question(
                "Which option is best suited for long-term archival data that is accessed rarely?",
                [
                  "Amazon S3 Glacier storage classes",
                  "Amazon EC2 instance store",
                  "Amazon Route 53",
                  "AWS CloudTrail",
                ],
                "A",
                "Choose a storage class designed for low-cost archival access.",
                "S3 Glacier storage classes are designed for archival data with infrequent access and retrieval trade-offs.",
                [
                  "S3 Glacier classes target long-term archival storage.",
                  "Instance store is temporary storage tied to an EC2 instance.",
                  "Route 53 provides DNS and domain routing.",
                  "CloudTrail records account activity and API events.",
                ]
              ),
            ],
          },
          {
            name: "Networking and Identity",
            slug: "networking-and-identity",
            questions: [
              question(
                "What does an Amazon VPC provide?",
                [
                  "a logically isolated network for AWS resources",
                  "a managed relational database",
                  "a global object-storage namespace",
                  "a user password manager",
                ],
                "A",
                "VPC is the foundational network boundary for many AWS resources.",
                "An Amazon VPC lets customers define a logically isolated virtual network in AWS.",
                [
                  "A VPC provides a logically isolated network.",
                  "Amazon RDS is a managed relational database service.",
                  "Amazon S3 provides object storage.",
                  "IAM manages identities and permissions, not a VPC password vault.",
                ]
              ),
              question(
                "Which statement about EC2 security groups is correct?",
                [
                  "They are stateful virtual firewalls for associated resources.",
                  "They replace IAM policies for controlling API access.",
                  "They automatically encrypt every EBS volume.",
                  "They are physical firewalls in AWS data centers.",
                ],
                "A",
                "Security groups control network traffic and track connection state.",
                "Security groups act as stateful virtual firewalls for resources such as EC2 instances.",
                [
                  "Security groups filter network traffic and are stateful.",
                  "IAM policies control identity permissions to AWS APIs.",
                  "EBS encryption is configured separately.",
                  "Security groups are virtual controls, not physical equipment.",
                ]
              ),
              question(
                "Which IAM principle recommends granting only the permissions needed to perform a task?",
                ["least privilege", "high availability", "elasticity", "data sovereignty"],
                "A",
                "Choose the principle that minimizes unnecessary permissions.",
                "Least privilege limits an identity's permissions to what it needs to do its job.",
                [
                  "Least privilege is the practice of granting only necessary permissions.",
                  "High availability concerns service uptime and resilience.",
                  "Elasticity adjusts capacity to demand.",
                  "Data sovereignty concerns geographic and legal control of data.",
                ]
              ),
              question(
                "Which AWS service provides DNS domain registration and routing?",
                ["Amazon Route 53", "Amazon EBS", "AWS KMS", "Amazon SQS"],
                "A",
                "Choose AWS's managed DNS service.",
                "Amazon Route 53 is a scalable DNS web service that supports domain registration and routing.",
                [
                  "Route 53 provides DNS and domain routing.",
                  "EBS provides block storage.",
                  "KMS manages cryptographic keys.",
                  "SQS provides message queuing.",
                ]
              ),
              question(
                "What is a common way to let an EC2 instance in a private subnet reach the internet for outbound updates without accepting unsolicited inbound connections?",
                [
                  "attach an internet gateway directly to the instance",
                  "route outbound traffic through a NAT gateway in a public subnet",
                  "open every inbound port in its security group",
                  "assign the subnet an S3 bucket policy",
                ],
                "B",
                "A private subnet commonly uses network address translation for outbound access.",
                "A NAT gateway in a public subnet lets private-subnet instances initiate outbound connections without being directly internet-addressable.",
                [
                  "An internet gateway alone does not provide the intended private-subnet outbound-only setup.",
                  "A NAT gateway provides outbound access while preventing unsolicited inbound initiation.",
                  "Opening all inbound ports is unsafe and does not solve the routing design.",
                  "S3 bucket policies govern object access, not subnet routing.",
                ],
                4,
                60
              ),
            ],
          },
        ],
      },
    ],
  },
];

function stableUuid(value: string) {
  const bytes = createHash("sha256")
    .update(`fanavera-seed:${value}`)
    .digest()
    .subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function optionsJson(options: FourOptions): Prisma.InputJsonObject {
  return {
    A: options[0],
    B: options[1],
    C: options[2],
    D: options[3],
  };
}

function explanationsJson(seed: SeedQuestion): Prisma.InputJsonObject {
  return {
    hint: seed.hint,
    summary: seed.summary,
    perOption: {
      A: { explanation: seed.optionExplanations[0] },
      B: { explanation: seed.optionExplanations[1] },
      C: { explanation: seed.optionExplanations[2] },
      D: { explanation: seed.optionExplanations[3] },
    },
  };
}

function validateSeedContent() {
  if (seedTracks.length < 2) throw new Error("Seed must include at least two tracks.");
  for (const track of seedTracks) {
    if (track.subjects.length < 2) {
      throw new Error(`${track.name} must include at least two subjects.`);
    }
    for (const subject of track.subjects) {
      if (subject.topics.length < 2) {
        throw new Error(`${track.name}/${subject.name} must include at least two topics.`);
      }
      for (const topic of subject.topics) {
        if (topic.questions.length !== 5) {
          throw new Error(`${track.name}/${topic.name} must include exactly five MCQs.`);
        }
      }
    }
  }
}

async function seed() {
  validateSeedContent();
  loadEnvConfig(process.cwd());
  const { prisma } = await import("../lib/prisma");

  try {
    let itemCount = 0;
    for (const trackSeed of seedTracks) {
      const track = await prisma.track.upsert({
        where: { slug: trackSeed.slug },
        create: {
          name: trackSeed.name,
          slug: trackSeed.slug,
          description: trackSeed.description,
          organizationId: null,
          isActive: true,
        },
        update: {
          name: trackSeed.name,
          description: trackSeed.description,
          organizationId: null,
          isActive: true,
        },
      });

      for (const [subjectIndex, subjectSeed] of trackSeed.subjects.entries()) {
        const subject = await prisma.subject.upsert({
          where: {
            trackId_slug: { trackId: track.id, slug: subjectSeed.slug },
          },
          create: {
            trackId: track.id,
            name: subjectSeed.name,
            slug: subjectSeed.slug,
            orderIndex: subjectIndex,
          },
          update: {
            name: subjectSeed.name,
            orderIndex: subjectIndex,
          },
        });

        for (const [topicIndex, topicSeed] of subjectSeed.topics.entries()) {
          const topic = await prisma.topic.upsert({
            where: {
              subjectId_slug: { subjectId: subject.id, slug: topicSeed.slug },
            },
            create: {
              subjectId: subject.id,
              name: topicSeed.name,
              slug: topicSeed.slug,
              orderIndex: topicIndex,
            },
            update: {
              name: topicSeed.name,
              orderIndex: topicIndex,
            },
          });

          for (const [questionIndex, questionSeed] of topicSeed.questions.entries()) {
            const id = stableUuid(
              `${trackSeed.slug}/${subjectSeed.slug}/${topicSeed.slug}/${questionIndex + 1}`
            );
            const itemData = {
              topicId: topic.id,
              organizationId: null,
              type: ItemType.MCQ,
              prompt: questionSeed.prompt,
              optionsJson: optionsJson(questionSeed.options),
              correctOption: questionSeed.correctOption,
              difficulty: questionSeed.difficulty,
              estimatedSeconds: questionSeed.estimatedSeconds,
              explanationsJson: explanationsJson(questionSeed),
            };
            await prisma.item.upsert({
              where: { id },
              create: { id, ...itemData },
              update: itemData,
            });
            itemCount += 1;
          }
        }
      }
    }
    console.info(`Seeded ${seedTracks.length} global tracks and ${itemCount} MCQ items.`);
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error("Prisma seed failed:", error);
  process.exitCode = 1;
});
