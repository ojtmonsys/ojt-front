import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone } from 'lucide-react';


const developers = [
    {
        name: 'Anjulius Mortega An',
        role: 'BSIT-CPT 4 Student',
        image: '/dev/anjulius.jpg',
        email: 'Anjuliusan@gmail.com',
        phone: '09633625072'
    },
    {
        name: 'Pheonix Ayame Andal',
        role: 'BSIT-CPT 4 Student',
        image: '/dev/ayame.jpg',
        email: 'phoenixandal101@gmail.com',
        phone: '09635138049'
    },
    {
        name: 'Jobert Elly Ledesma',
        role: 'BSIT-CPT 4 Student',
        image: '/dev/jobert.jpg',
        email: 'jeledesma@slsu.edu.ph',
        phone: '09065406497'
    },
    {
        name: 'Joejen Villasanta',
        role: 'BSIT-CPT 4 Student',
        image: '/dev/joejen.jpg',
        email: 'jcvillasanta@slsu.edu.ph',
        phone: '09708282738'
    }
];

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export const About: React.FC = () => {
    return (
        <div className="space-y-12 max-w-7xl mx-auto font-sans py-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center space-y-2"
            >
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white tracking-tight">
                    Meet the Team
                </h1>
                <p className="text-gray-500 dark:text-slate-400">
                    BSIT-CPT 4 Developers
                </p>
            </motion.div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-4 md:px-0"
            >
                {developers.map((dev, index) => (
                    <motion.div key={index} variants={item}>
                        <div className="flex flex-col items-center group bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
                            <div className="relative mb-4 overflow-hidden rounded-full w-32 h-32 shadow-sm ring-4 ring-indigo-50 dark:ring-indigo-900/20">
                                <img
                                    src={dev.image}
                                    alt={dev.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white text-center leading-tight mb-1">{dev.name}</h3>
                            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-4">
                                {dev.role}
                            </p>

                            <div className="flex flex-col gap-2 w-full">
                                <a href={`mailto:${dev.email}`} className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors bg-slate-50 dark:bg-slate-700/50 py-2 px-3 rounded-lg w-full">
                                    <Mail size={14} />
                                    <span className="truncate">{dev.email}</span>
                                </a>
                                <a href={`tel:${dev.phone}`} className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors bg-slate-50 dark:bg-slate-700/50 py-2 px-3 rounded-lg w-full">
                                    <Phone size={14} />
                                    <span>{dev.phone}</span>
                                </a>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};
