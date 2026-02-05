export interface Heuristic {
    slug: string;
    title: string;
    description: string;
    details: string;
    icon: string;
}

export const heuristics: Heuristic[] = [
    {
        slug: 'visibility-of-system-status',
        title: 'Visibility of system status',
        description: 'The design should always keep users informed about what is going on.',
        details: 'The design should always keep users informed about what is going on, through appropriate feedback within a reasonable amount of time. When users know the current system status, they learn the outcome of their prior interactions and determine next steps. Predictable interactions create trust in the product as well as the brand.',
        icon: 'Activity'
    },
    {
        slug: 'match-between-system-and-real-world',
        title: 'Match between system and the real world',
        description: 'The design should speak the users\' language.',
        details: 'The design should speak the users\' language. Use words, phrases, and concepts familiar to the user, rather than internal jargon. Follow real-world conventions, making information appear in a natural and logical order. The way you should design depends on your specific users. Terms, concepts, icons, and images that seem perfectly clear to you and your colleagues may be unfamiliar or confusing to your users.',
        icon: 'Globe'
    },
    {
        slug: 'user-control-and-freedom',
        title: 'User control and freedom',
        description: 'Users often perform actions by mistake. They need a clearly marked "emergency exit".',
        details: 'Users often perform actions by mistake. They need a clearly marked "emergency exit" to leave the unwanted action without having to go through an extended process. When it\'s easy for people to back out of a process or undo an action, it fosters a sense of freedom and confidence. Exits allow users to remain in control of the system and avoid getting stuck and feeling frustrated.',
        icon: 'RotateCcw'
    },
    {
        slug: 'consistency-and-standards',
        title: 'Consistency and standards',
        description: 'Users should not have to wonder whether different words mean the same thing.',
        details: 'Users should not have to wonder whether different words, situations, or actions mean the same thing. Follow platform and industry conventions. Jakob\'s Law states that people spend most of their time on other digital products. Finally, users\' expectations are set by those other products. Failing to maintain consistency may increase the users\' cognitive load by forcing them to learn something new.',
        icon: 'Copy'
    },
    {
        slug: 'error-prevention',
        title: 'Error prevention',
        description: 'The best designs carefully prevent problems from occurring in the first place.',
        details: 'Good error messages are important, but the best designs carefully prevent problems from occurring in the first place. Either eliminate error-prone conditions, or check for them and present users with a confirmation option before they commit to the action. There are two types of errors: slips and mistakes. Slips are unconscious errors caused by inattention. Mistakes are conscious errors based on a mismatch between the user\'s mental model and the design.',
        icon: 'ShieldAlert'
    },
    {
        slug: 'recognition-rather-than-recall',
        title: 'Recognition rather than recall',
        description: 'Minimize the user\'s memory load by making elements, actions, and options visible.',
        details: 'Minimize the user\'s memory load by making elements, actions, and options visible. The user should not have to remember information from one part of the interface to another. Information required to use the design (e.g. field labels or menu items) should be visible or easily retrievable when needed. Humans have limited short-term memories. Interfaces that promote recognition reduce the amount of cognitive effort required from users.',
        icon: 'Eye'
    },
    {
        slug: 'flexibility-and-efficiency-of-use',
        title: 'Flexibility and efficiency of use',
        description: 'Shortcuts may speed up the interaction for the expert user.',
        details: 'Shortcuts — hidden from novice users — may speed up the interaction for the expert user such that the design can cater to both inexperienced and experienced users. Allow users to tailor frequent actions. Flexible systems can be used in different ways, so that people can pick the method that works for them.',
        icon: 'Zap'
    },
    {
        slug: 'aesthetic-and-minimalist-design',
        title: 'Aesthetic and minimalist design',
        description: 'Interfaces should not contain information that is irrelevant or rarely needed.',
        details: 'Interfaces should not contain information that is irrelevant or rarely needed. Every extra unit of information in an interface competes with the relevant units of information and diminishes their relative visibility. This heuristic doesn\'t mean you have to use a flat design — it\'s about making sure you\'re keeping the content and visual design focused on the essentials. Ensure that the visual elements of the interface support the user\'s primary goals.',
        icon: 'Palette'
    },
    {
        slug: 'help-users-recognize-diagnose-and-recover-from-errors',
        title: 'Help users recognize, diagnose, and recover from errors',
        description: 'Error messages should be expressed in plain language.',
        details: 'Error messages should be expressed in plain language (no error codes), precisely indicate the problem, and constructively suggest a solution. These error messages should also be presented with visual cues that will help users notice and recognize them.',
        icon: 'LifeBuoy'
    },
    {
        slug: 'help-and-documentation',
        title: 'Help and documentation',
        description: 'It’s best if the system doesn’t need any additional explanation.',
        details: 'It’s best if the system doesn’t need any additional explanation. However, it may be necessary to provide documentation to help users understand how to complete their tasks. Help and documentation content should be easy to search and focused on the user\'s task. Keep it concise, and list concrete steps that need to be carried out.',
        icon: 'HelpCircle'
    }
];
