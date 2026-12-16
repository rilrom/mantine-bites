import {
	AppShell,
	Container,
	Group,
	RemoveScroll,
	Tooltip,
	useMantineColorScheme,
} from "@mantine/core";
import { useHotkeys } from "@mantine/hooks";
import {
	ColorSchemeControl,
	HeaderControl,
	HeaderControls,
} from "@mantinex/mantine-header";
import { MantineLogo } from "@mantinex/mantine-logo";
import { meta } from "@mantinex/mantine-meta";
import cx from "clsx";
import Link from "next/link";
import type React from "react";
import { REPO_URL } from "../../data";
import classes from "./Shell.module.css";

interface ShellProps {
	children: React.ReactNode;
	/** Stretches the header to the full width and removes the bottom padding below the page. */
	fluid?: boolean;
}

export function Shell({ children, fluid }: ShellProps) {
	const { toggleColorScheme } = useMantineColorScheme();
	useHotkeys([["mod + J", toggleColorScheme]]);

	return (
		<AppShell header={{ height: 60 }}>
			<AppShell.Header
				className={cx(RemoveScroll.classNames.zeroRight, classes.header)}
			>
				<Container size="lg" fluid={fluid} px="md" className={classes.inner}>
					<Link href="/" className={cx("mantine-focus-auto", classes.logo)}>
						<MantineLogo type="mark" size={30} aria-hidden />
						Mantine Bites
					</Link>

					<Group gap="xs" visibleFrom="sm">
						<Tooltip.Group openDelay={600} closeDelay={100}>
							<HeaderControl
								component="a"
								href="https://mantine.dev/"
								target="_blank"
								rel="noreferrer"
								tooltip="Mantine documentation"
								className={classes.mantineControl}
							>
								<MantineLogo type="mark" size={32} color="transparent" />
							</HeaderControl>
						</Tooltip.Group>
						<HeaderControls
							githubLink={REPO_URL}
							withDirectionToggle={false}
							withSearch={false}
							withSupport={false}
							discordLink={meta.discordLink}
						/>
					</Group>

					<Group hiddenFrom="sm">
						<ColorSchemeControl />
					</Group>
				</Container>
			</AppShell.Header>
			<AppShell.Main>
				<div className={fluid ? undefined : classes.main}>{children}</div>
			</AppShell.Main>
		</AppShell>
	);
}
