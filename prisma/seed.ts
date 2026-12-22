import { PrismaClient, Role, TeacherApprovalStatus, CourseStatus, BookingStatus } from "@prisma/client";

const prisma = new PrismaClient();

function futureDate(daysAhead: number, hour: number, minute = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function main() {
  console.log("Seeding EduNest database...");

  // 1. Admin (replace cognitoSub/cognitoUsername after creating real Admin in CloudShell)
  await prisma.user.upsert({
    where: { email: "admin@edunest.local" },
    update: {},
    create: {
      cognitoSub: "seed-admin-sub",
      cognitoUsername: "seed-admin-sub",
      email: "admin@edunest.local",
      fullName: "Ananya Deshmukh",
      role: Role.ADMIN,
      emailVerified: true,
      phone: "+91 98200 10001",
      bio: "Platform moderator ensuring quality tutors and safe bookings for every family.",
    },
  });

  // 2. Approved Teachers
  const priya = await prisma.user.upsert({
    where: { email: "priya.sharma@edunest.local" },
    update: {},
    create: {
      cognitoSub: "seed-teacher-1",
      cognitoUsername: "seed-teacher-1",
      email: "priya.sharma@edunest.local",
      fullName: "Priya Sharma",
      role: Role.TEACHER,
      emailVerified: true,
      phone: "+91 98200 20001",
      bio: "M.Sc. Mathematics educator with 8 years of experience helping Grades 8–12 build genuine problem-solving intuition.",
      teacherProfile: {
        create: {
          subjects: "Mathematics, Statistics",
          experienceYears: 8,
          approvalStatus: TeacherApprovalStatus.APPROVED,
          reviewedAt: new Date(),
        },
      },
    },
  });

  const rohan = await prisma.user.upsert({
    where: { email: "rohan.kulkarni@edunest.local" },
    update: {},
    create: {
      cognitoSub: "seed-teacher-2",
      cognitoUsername: "seed-teacher-2",
      email: "rohan.kulkarni@edunest.local",
      fullName: "Rohan Kulkarni",
      role: Role.TEACHER,
      emailVerified: true,
      phone: "+91 98200 20002",
      bio: "B.Tech (IIT Bombay) passionate about making Physics visual and engaging through everyday experiments.",
      teacherProfile: {
        create: {
          subjects: "Physics, Mathematics",
          experienceYears: 6,
          approvalStatus: TeacherApprovalStatus.APPROVED,
          reviewedAt: new Date(),
        },
      },
    },
  });

  // Pending Teacher for Admin queue
  await prisma.user.upsert({
    where: { email: "kabir.joshi@edunest.local" },
    update: {},
    create: {
      cognitoSub: "seed-teacher-3",
      cognitoUsername: "seed-teacher-3",
      email: "kabir.joshi@edunest.local",
      fullName: "Kabir Joshi",
      role: Role.TEACHER,
      emailVerified: true,
      phone: "+91 98200 20004",
      bio: "Software engineer teaching Python, web basics, and logical thinking.",
      teacherProfile: {
        create: {
          subjects: "Computer Science",
          experienceYears: 4,
          approvalStatus: TeacherApprovalStatus.PENDING,
        },
      },
    },
  });

  // 3. Parents
  const parent1 = await prisma.user.upsert({
    where: { email: "parent@edunest.local" },
    update: {},
    create: {
      cognitoSub: "seed-parent-1",
      cognitoUsername: "seed-parent-1",
      email: "parent@edunest.local",
      fullName: "Neha Patil",
      role: Role.PARENT,
      emailVerified: true,
      phone: "+91 98200 30001",
      bio: "Parent of a Grade 10 student looking for structured weekly math and science mentoring.",
    },
  });

  // 4. Sample Courses
  const existingCourses = await prisma.course.count();
  if (existingCourses === 0) {
    const algebra = await prisma.course.create({
      data: {
        teacherId: priya.id,
        title: "Algebra & Quadratic Mastery (Grade 9–10)",
        subject: "Mathematics",
        description:
          "Build rock-solid confidence with linear equations, polynomials, quadratic formulas, and word problems using visual proofs and guided board-exam practice sheets.",
        priceCents: 65000,
        status: CourseStatus.APPROVED,
        reviewedAt: new Date(),
      },
    });

    const physics = await prisma.course.create({
      data: {
        teacherId: rohan.id,
        title: "Visual Physics: Motion, Force & Energy",
        subject: "Physics",
        description:
          "Walk through kinematics, Newton's laws, momentum, and energy conservation using interactive simulations and graded numerical drills.",
        priceCents: 75000,
        status: CourseStatus.APPROVED,
        reviewedAt: new Date(),
      },
    });

    await prisma.course.create({
      data: {
        teacherId: rohan.id,
        title: "Organic Chemistry Starter Workshop",
        subject: "Chemistry",
        description:
          "Demystify hydrocarbons, functional groups, isomerism, and reaction mechanisms with memorable visual maps and concise notes.",
        priceCents: 80000,
        status: CourseStatus.PENDING_REVIEW,
      },
    });

    const slot1 = await prisma.timeSlot.create({
      data: {
        courseId: algebra.id,
        startTime: futureDate(1, 17, 0),
        endTime: futureDate(1, 18, 0),
      },
    });

    await prisma.timeSlot.createMany({
      data: [
        {
          courseId: algebra.id,
          startTime: futureDate(2, 18, 0),
          endTime: futureDate(2, 19, 0),
        },
        {
          courseId: physics.id,
          startTime: futureDate(1, 19, 0),
          endTime: futureDate(1, 20, 0),
        },
        {
          courseId: physics.id,
          startTime: futureDate(3, 17, 30),
          endTime: futureDate(3, 18, 30),
        },
      ],
    });

    await prisma.booking.create({
      data: {
        slotId: slot1.id,
        parentId: parent1.id,
        status: BookingStatus.ACTIVE,
        notes: "Please focus on factoring word problems during the second half.",
      },
    });
  }

  console.log("Seed completed.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
